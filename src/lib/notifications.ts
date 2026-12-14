/**
 * Notifikasi sistem otomatis untuk setiap waktu sholat wajib.
 *
 * Notifikasi dijadwalkan di sistem Android (AlarmManager) sehingga tetap
 * muncul walau aplikasi sedang tidak dibuka. Ketika aplikasi terbuka,
 * layar Adzan & Iqamah di dalam aplikasi yang tampil (lihat usePrayerPhase).
 *
 * Notifikasi hanya memakai bunyi notifikasi biasa — tidak memutar suara adzan,
 * karena adzan dikumandangkan langsung oleh muadzin.
 */
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { prayerLabel, upcomingWajib, type Location } from './prayer';
import { formatHM, labelZona } from './time';

export const CHANNEL_ADZAN = 'waktu-sholat';
export const CHANNEL_PENGINGAT = 'pengingat';

const supported = Platform.OS !== 'web';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    // Saat aplikasi terbuka, layar Adzan sudah tampil; cukup bunyi notifikasi biasa.
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/** Buat channel Android & minta izin notifikasi. Mengembalikan true bila diizinkan. */
export async function setupNotifications(): Promise<boolean> {
  if (!supported) return false;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ADZAN, {
        name: 'Masuk Waktu Sholat',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
      });
      await Notifications.setNotificationChannelAsync(CHANNEL_PENGINGAT, {
        name: 'Pengingat Sebelum Sholat',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
      });
    }
    const current = await Notifications.getPermissionsAsync();
    if (current.status === 'granted') return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.status === 'granted';
  } catch {
    return false;
  }
}

type ScheduleOptions = {
  location: Location;
  masjidName: string;
  enabled: boolean;
  reminderMinutes: number;
};

/** Hapus semua jadwal lama lalu jadwalkan ulang notifikasi untuk 48 jam ke depan. */
export async function rescheduleNotifications(opts: ScheduleOptions): Promise<number> {
  if (!supported) return 0;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!opts.enabled) return 0;

  const now = new Date();
  const events = upcomingWajib(opts.location, now, 48);
  const zona = labelZona(opts.location.tz);
  let count = 0;

  for (const ev of events) {
    const label = prayerLabel(ev.key, ev.weekday);
    const jam = `${formatHM(ev.time, opts.location.tz)} ${zona}`;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Waktu Sholat ${label} Telah Tiba`,
        body: `${jam} • ${opts.masjidName} (${opts.location.name}). Mari bersiap menunaikan sholat.`,
        sound: 'default',
        data: { prayer: ev.key },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: ev.time,
        channelId: CHANNEL_ADZAN,
      },
    });
    count++;

    if (opts.reminderMinutes > 0) {
      const remindAt = new Date(ev.time.getTime() - opts.reminderMinutes * 60_000);
      if (remindAt.getTime() > now.getTime()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `${opts.reminderMinutes} menit lagi waktu ${label}`,
            body: `Waktu ${label} pukul ${jam} di ${opts.location.name}.`,
            data: { prayer: ev.key, reminder: true },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: remindAt,
            channelId: CHANNEL_PENGINGAT,
          },
        });
        count++;
      }
    }
  }
  return count;
}

/** Kirim notifikasi uji coba 5 detik dari sekarang. */
export async function sendTestNotification(): Promise<boolean> {
  if (!supported) return false;
  const ok = await setupNotifications();
  if (!ok) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Tes Notifikasi Jadwal Sholat',
      body: 'Notifikasi waktu sholat sudah aktif di perangkat ini.',
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CHANNEL_ADZAN,
    },
  });
  return true;
}

export const notificationsSupported = supported;

export type PermissionStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export async function getPermissionStatus(): Promise<PermissionStatus> {
  if (!supported) return 'unsupported';
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.status === 'granted') return 'granted';
    return p.canAskAgain ? 'default' : 'denied';
  } catch {
    return 'unsupported';
  }
}

/** Daftar notifikasi terjadwal (untuk ditampilkan di Pengaturan). */
export async function pendingNotifications(): Promise<{ at: number; title: string }[]> {
  if (!supported) return [];
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    return all
      .map((n) => {
        const t = n.trigger as { value?: number; date?: number | string } | null;
        const at = t?.value ?? (t?.date !== undefined ? new Date(t.date).getTime() : NaN);
        return { at: Number(at), title: n.content.title ?? '' };
      })
      .filter((n) => Number.isFinite(n.at))
      .sort((a, b) => a.at - b.at);
  } catch {
    return [];
  }
}
