import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Focusable } from '../components/Focusable';
import { BackChip } from '../components/ui';
import { labelZona } from '../lib/time';
import { useNav, type Route } from '../state/navigation';
import { usePhase } from '../state/phase';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

type Item = { icon: string; title: string; desc: string; route?: Route; action?: () => void };

export function SettingsScreen() {
  const nav = useNav();
  const { simulate } = usePhase();
  const { settings } = useSettings();
  const loc = settings.location;

  const items: Item[] = [
    { icon: '🖼️', title: 'Change Image Slider', desc: 'Ubah gambar yang ditampilkan di slider utama', route: { name: 'slider' } },
    { icon: '📖', title: 'Change Verses Home', desc: 'Atur ayat-ayat yang ditampilkan di halaman utama', route: { name: 'verse' } },
    { icon: '🕌', title: 'Masjid Name and Address', desc: 'Kelola nama dan alamat masjid', route: { name: 'masjid' } },
    { icon: '📝', title: 'Running Text Footer', desc: 'Ubah teks berjalan di bagian bawah', route: { name: 'footer' } },
    { icon: '⏰', title: 'Waktu Jeda Iqomah', desc: 'Atur durasi waktu jeda sebelum iqomah', route: { name: 'iqamahDelay' } },
    {
      icon: '📍',
      title: 'Pengaturan Lokasi',
      desc: `Lokasi jadwal sholat saat ini: ${loc.name} (${labelZona(loc.tz)})`,
      route: { name: 'location' },
    },
    {
      icon: '🔔',
      title: 'Notifikasi & Suara',
      desc: 'Notifikasi otomatis, bip iqamah, lama layar adzan & layar hitam saat sholat',
      route: { name: 'notif' },
    },
    {
      icon: '▶️',
      title: 'Simulasi Adzan & Iqamah',
      desc: 'Uji layar adzan (15 dtk), hitung mundur iqamah (30 dtk), lalu layar hitam (20 dtk)',
      action: () => {
        nav.home();
        simulate();
      },
    },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <BackChip light />
        <Text style={styles.headerTitle}>Pengaturan</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {items.map((it, i) => (
          <Focusable
            key={it.title}
            preferred={i === 0}
            onPress={() => (it.route ? nav.push(it.route) : it.action?.())}
            style={styles.card}
            focusStyle={styles.cardFocus}
          >
            {(focused) => (
              <>
                <View style={styles.iconCircle}>
                  <Text style={styles.icon}>{it.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, focused && { color: '#555' }]}>{it.title}</Text>
                  <Text style={styles.desc}>{it.desc}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </>
            )}
          </Focusable>
        ))}
        {Platform.OS === 'web' && (
          <Text style={styles.keyHelp}>
            Keyboard: ← ↑ → ↓ pindah • Enter pilih • Esc / Backspace kembali • F atau klik dua kali = layar penuh
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  header: {
    height: 84,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    zIndex: 2,
  },
  headerTitle: { fontFamily: fonts.bold, fontSize: 27, color: colors.white, paddingTop: 4 },
  list: { padding: 20, gap: 18 },
  card: {
    height: 106,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 20,
    gap: 22,
    borderWidth: 3,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  cardFocus: { backgroundColor: '#e6e6e6', borderColor: colors.focus },
  iconCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 32 },
  title: { fontFamily: fonts.semibold, fontSize: 23, color: '#333' },
  desc: { fontFamily: fonts.regular, fontSize: 18, color: '#666', marginTop: 8 },
  chevron: { fontSize: 30, color: '#888', marginRight: 6 },
  keyHelp: { fontFamily: fonts.regular, fontSize: 17, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
});
