import React, { useCallback, useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Focusable';
import { BackChip, Chip, ToggleRow } from '../components/ui';
import { formatHijri, toHijri } from '../lib/hijri';
import {
  getPermissionStatus,
  notificationsSupported,
  pendingNotifications,
  sendTestNotification,
  type PermissionStatus,
} from '../lib/notifications';
import { formatHM, labelZona, localParts } from '../lib/time';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

const REMINDERS = [0, 5, 10, 15];
const ADZAN_MIN = [1, 2, 3, 4, 5];
const SHOLAT_MIN = [5, 6, 7, 8, 10];
const HIJRI_ADJ = [-2, -1, 0, 1, 2];
const isWeb = Platform.OS === 'web';

const PERMISSION_TEXT: Record<PermissionStatus, string> = {
  granted: 'Diizinkan ✓',
  default: isWeb
    ? 'Belum diizinkan — browser akan bertanya saat Anda klik/menekan tombol, atau tekan "Kirim Notifikasi Uji Coba"'
    : 'Belum diizinkan — tekan "Kirim Notifikasi Uji Coba"',
  denied: isWeb
    ? 'Diblokir — klik ikon gembok di samping alamat situs, lalu izinkan Notifikasi'
    : 'Diblokir — aktifkan di Pengaturan Android › Aplikasi › Jadwal Sholat TV',
  unsupported: 'Browser ini tidak mendukung notifikasi',
};

export function NotifScreen() {
  const { settings, update } = useSettings();
  const [testMsg, setTestMsg] = useState('');
  const [permission, setPermission] = useState<PermissionStatus>('unsupported');
  const [pending, setPending] = useState<{ at: number; title: string }[]>([]);
  const p = localParts(new Date(), settings.location.tz);

  const refresh = useCallback(async () => {
    setPermission(await getPermissionStatus());
    setPending(await pendingNotifications());
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 2000);
    return () => clearInterval(id);
  }, [refresh, settings.notificationsEnabled, settings.reminderMinutes]);

  const test = async () => {
    setTestMsg('Mengirim...');
    const ok = await sendTestNotification();
    setTestMsg(
      ok
        ? 'Notifikasi uji coba akan muncul dalam 5 detik.'
        : notificationsSupported
          ? isWeb
            ? 'Izin notifikasi ditolak browser. Klik ikon gembok di samping alamat situs, izinkan Notifikasi.'
            : 'Izin notifikasi ditolak. Aktifkan di Pengaturan Android > Aplikasi.'
          : 'Perangkat/browser ini tidak mendukung notifikasi.',
    );
    refresh();
  };

  const zona = labelZona(settings.location.tz);
  const next = pending.find((n) => n.at > Date.now());

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <BackChip light />
        <Text style={styles.headerTitle}>Notifikasi & Suara</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <ToggleRow
          preferred
          title="Bunyi bip menjelang iqamah"
          desc="Bip pendek di 5 detik terakhir hitung mundur iqamah. Aplikasi tidak memutar suara adzan — adzan oleh muadzin"
          value={settings.soundEnabled}
          onChange={(v) => update({ soundEnabled: v })}
        />
        <ToggleRow
          title="Notifikasi waktu sholat otomatis"
          desc={
            isWeb
              ? 'Notifikasi browser tiap masuk waktu Subuh, Dzuhur, Ashar, Maghrib, Isya — selama halaman ini tetap terbuka (boleh di tab lain)'
              : 'Tampilkan notifikasi sistem Android tiap masuk waktu Subuh, Dzuhur, Ashar, Maghrib, Isya'
          }
          value={settings.notificationsEnabled}
          onChange={(v) => update({ notificationsEnabled: v })}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pengingat sebelum waktu sholat</Text>
          <View style={styles.chips}>
            {REMINDERS.map((m) => (
              <Chip
                key={m}
                label={m === 0 ? 'Mati' : `${m} menit`}
                selected={settings.reminderMinutes === m}
                onPress={() => update({ reminderMinutes: m })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lama tampilan layar Adzan</Text>
          <View style={styles.chips}>
            {ADZAN_MIN.map((m) => (
              <Chip
                key={m}
                label={`${m} menit`}
                selected={settings.adzanDurationSec === m * 60}
                onPress={() => update({ adzanDurationSec: m * 60 })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lama layar hitam (jam saja) setelah iqamah, selama sholat</Text>
          <View style={styles.chips}>
            {SHOLAT_MIN.map((m) => (
              <Chip
                key={m}
                label={`${m} menit`}
                selected={settings.sholatDurationSec === m * 60}
                onPress={() => update({ sholatDurationSec: m * 60 })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Koreksi tanggal Hijriah — hari ini:{' '}
            {formatHijri(toHijri(p.year, p.month, p.day, settings.hijriAdjust))}
          </Text>
          <View style={styles.chips}>
            {HIJRI_ADJ.map((d) => (
              <Chip
                key={d}
                label={d > 0 ? `+${d} hari` : d === 0 ? '0' : `${d} hari`}
                selected={settings.hijriAdjust === d}
                onPress={() => update({ hijriAdjust: d })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Status notifikasi</Text>
          <Text style={styles.statusLine}>
            Izin {isWeb ? 'browser' : 'Android'}: <Text style={styles.statusValue}>{PERMISSION_TEXT[permission]}</Text>
          </Text>
          <Text style={styles.statusLine}>
            Berikutnya:{' '}
            <Text style={styles.statusValue}>
              {!settings.notificationsEnabled
                ? 'notifikasi dimatikan'
                : next
                  ? `${next.title} — ${formatHM(new Date(next.at), settings.location.tz)} ${zona}`
                  : '-'}
            </Text>
            {settings.notificationsEnabled && pending.length > 0 && (
              <Text style={styles.statusMuted}>  ({pending.length} notifikasi terjadwal, 48 jam ke depan)</Text>
            )}
          </Text>
        </View>

        <View style={[styles.section, { flexDirection: 'row', alignItems: 'center', gap: 20 }]}>
          <Button title="Kirim Notifikasi Uji Coba" color={colors.blue} onPress={test} style={{ width: 380 }} />
          {!!testMsg && <Text style={styles.testMsg}>{testMsg}</Text>}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  header: { height: 84, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.bold, fontSize: 27, color: colors.white, paddingTop: 4 },
  content: { padding: 22, gap: 16, paddingBottom: 40 },
  section: {
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 18,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  sectionTitle: { fontFamily: fonts.semibold, fontSize: 21, color: '#333', marginBottom: 14 },
  chips: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  testMsg: { flex: 1, fontFamily: fonts.regular, fontSize: 18, color: colors.textBody },
  statusLine: { fontFamily: fonts.regular, fontSize: 19, color: colors.textBody, marginBottom: 6 },
  statusValue: { fontFamily: fonts.semibold, color: colors.text },
  statusMuted: { fontFamily: fonts.regular, color: colors.textMuted, fontSize: 17 },
});
