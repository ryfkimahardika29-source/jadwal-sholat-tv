/**
 * Notifikasi waktu sholat versi WEB (browser).
 *
 * Metro otomatis memakai file ini saat aplikasi dijalankan di browser; versi
 * Android ada di notifications.ts dengan fungsi-fungsi yang sama.
 *
 * Memakai Notification API bawaan browser. Browser tidak bisa menjadwalkan
 * notifikasi ketika halaman ditutup, jadi jadwal diperiksa setiap detik selama
 * halaman tetap terbuka (boleh di tab lain atau jendela diminimalkan).
 * Bunyinya bunyi notifikasi biasa dari sistem — bukan suara adzan.
 */
import { Asset } from 'expo-asset';

import { prayerLabel, upcomingWajib, type Location } from './prayer';
import { formatHM, labelZona } from './time';

export const CHANNEL_ADZAN = 'waktu-sholat';
export const CHANNEL_PENGINGAT = 'pengingat';

const supported = typeof window !== 'undefined' && 'Notification' in window;
export const notificationsSupported = supported;

export type PermissionStatus = 'granted' | 'denied' | 'default' | 'unsupported';

type Pending = { tag: string; at: number; title: string; body: string };

/** Notifikasi yang terlambat lebih dari ini (mis. komputer sempat tidur) dilewati. */
const LATE_LIMIT_MS = 3 * 60_000;

let queue: Pending[] = [];
let timer: ReturnType<typeof setInterval> | null = null;
let askOnInteraction = false;
let iconUri: string | null = null;

function icon() {
  if (iconUri === null) {
    try {
      iconUri = Asset.fromModule(require('../../assets/images/icon.png')).uri;
    } catch {
      iconUri = '';
    }
  }
  return iconUri || undefined;
}

function show(title: string, body: string, tag: string) {
  if (!supported || Notification.permission !== 'granted') return false;
  try {
    const n = new Notification(title, { body, tag, icon: icon() });
    n.onclick = () => {
      window.focus();
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

function tick() {
  const now = Date.now();
  if (!queue.some((q) => q.at <= now)) return;
  const due = queue.filter((q) => q.at <= now);
  queue = queue.filter((q) => q.at > now);
  for (const q of due) {
    if (now - q.at <= LATE_LIMIT_MS) show(q.title, q.body, q.tag);
  }
}

function ensureTimer() {
  if (!timer) timer = setInterval(tick, 1000);
}

/**
 * Browser hanya mengizinkan permintaan izin setelah ada interaksi pengguna,
 * jadi izin diminta pada klik / tombol keyboard pertama di halaman.
 */
function requestOnFirstInteraction() {
  if (askOnInteraction || Notification.permission !== 'default') return;
  askOnInteraction = true;
  const ask = () => {
    window.removeEventListener('pointerdown', ask, true);
    window.removeEventListener('keydown', ask, true);
    if (Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', ask, true);
  window.addEventListener('keydown', ask, true);
}

export async function getPermissionStatus(): Promise<PermissionStatus> {
  if (!supported) return 'unsupported';
  return Notification.permission as PermissionStatus;
}

/**
 * Menyiapkan notifikasi browser. Jadwal SELALU disusun (juga saat izin belum
 * diberikan / diblokir); izin diperiksa saat notifikasi akan tampil, jadi
 * begitu izin diberikan belakangan notifikasi langsung berjalan tanpa refresh.
 */
export async function setupNotifications(): Promise<boolean> {
  if (!supported) return false;
  requestOnFirstInteraction();
  return true;
}

type ScheduleOptions = {
  location: Location;
  masjidName: string;
  enabled: boolean;
  reminderMinutes: number;
};

/** Susun ulang antrean notifikasi untuk 48 jam ke depan. */
export async function rescheduleNotifications(opts: ScheduleOptions): Promise<number> {
  queue = [];
  if (!supported || !opts.enabled) return 0;
  ensureTimer();

  const now = new Date();
  const zona = labelZona(opts.location.tz);
  for (const ev of upcomingWajib(opts.location, now, 48)) {
    const label = prayerLabel(ev.key, ev.weekday);
    const jam = `${formatHM(ev.time, opts.location.tz)} ${zona}`;
    queue.push({
      tag: `${ev.dateKey}-${ev.key}`,
      at: ev.time.getTime(),
      title: `Waktu Sholat ${label} Telah Tiba`,
      body: `${jam} • ${opts.masjidName} (${opts.location.name}). Mari bersiap menunaikan sholat.`,
    });
    if (opts.reminderMinutes > 0) {
      const at = ev.time.getTime() - opts.reminderMinutes * 60_000;
      if (at > now.getTime()) {
        queue.push({
          tag: `${ev.dateKey}-${ev.key}-pengingat`,
          at,
          title: `${opts.reminderMinutes} menit lagi waktu ${label}`,
          body: `Waktu ${label} pukul ${jam} di ${opts.location.name}.`,
        });
      }
    }
  }
  queue.sort((a, b) => a.at - b.at);
  return queue.length;
}

/** Kirim notifikasi uji coba 5 detik dari sekarang (meminta izin bila perlu). */
export async function sendTestNotification(): Promise<boolean> {
  if (!supported) return false;
  let perm = Notification.permission;
  if (perm === 'default') {
    try {
      perm = await Notification.requestPermission();
    } catch {
      return false;
    }
  }
  if (perm !== 'granted') return false;
  setTimeout(() => {
    show('Tes Notifikasi Jadwal Sholat', 'Notifikasi waktu sholat sudah aktif di browser ini.', 'tes');
  }, 5000);
  return true;
}

/** Daftar notifikasi yang sedang menunggu (untuk ditampilkan di Pengaturan). */
export async function pendingNotifications(): Promise<{ at: number; title: string }[]> {
  return queue.map(({ at, title }) => ({ at, title }));
}
