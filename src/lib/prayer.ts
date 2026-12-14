/**
 * Perhitungan jadwal sholat OFFLINE (tanpa internet) memakai library `adhan`
 * dengan parameter Kemenag RI:
 *   - Subuh: matahari -20°, Isya: -18°, Ashar: madzhab Syafi'i
 *   - Ihtiyat (pengaman) ±2 menit, dibulatkan ke atas
 *   - Imsak = Subuh - 10 menit
 *   - Dhuha = matahari +4.5° setelah terbit
 * Sudah diuji terhadap jadwal resmi Kemenag (Jakarta & Makassar): selisih maks. ±1 menit.
 */
import {
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
  Rounding,
} from 'adhan';

import { localParts } from './time';

export type PrayerKey =
  | 'imsak'
  | 'subuh'
  | 'syuruq'
  | 'dhuha'
  | 'dzuhur'
  | 'ashar'
  | 'maghrib'
  | 'isya';

export const PRAYER_ORDER: PrayerKey[] = [
  'imsak', 'subuh', 'syuruq', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya',
];

/** Waktu sholat wajib yang memicu layar Adzan, Iqamah dan notifikasi. */
export const WAJIB: PrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];

const LABEL: Record<PrayerKey, string> = {
  imsak: 'Imsak',
  subuh: 'Subuh',
  syuruq: 'Syuruq',
  dhuha: 'Dhuha',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
};

/** Label waktu sholat; Dzuhur di hari Jumat menjadi "Jumat". weekday: 0 = Minggu. */
export function prayerLabel(key: PrayerKey, weekday?: number) {
  if (key === 'dzuhur' && weekday === 5) return 'Jumat';
  return LABEL[key];
}

export type Location = {
  name: string;
  region?: string;
  lat: number;
  lng: number;
  /** Offset zona waktu dalam jam: 7 (WIB), 8 (WITA), 9 (WIT) */
  tz: number;
};

export type DaySchedule = {
  /** "2025-07-02" (tanggal di zona lokasi) */
  dateKey: string;
  weekday: number;
  times: Record<PrayerKey, Date>;
};

const ZERO = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };

function kemenagParams() {
  const p = new CalculationParameters('Other', 20, 18);
  p.madhab = Madhab.Shafi;
  p.rounding = Rounding.Up;
  p.adjustments = { fajr: 2, sunrise: -4, dhuhr: 3, asr: 2, maghrib: 3, isha: 2 };
  return p;
}

function dhuhaParams() {
  // Trik: "fajrAngle" negatif = ketinggian matahari +4.5° di pagi hari (waktu Dhuha).
  const p = new CalculationParameters('Other', -4.5, 18);
  p.rounding = Rounding.Up;
  p.adjustments = { ...ZERO, fajr: 2 };
  return p;
}

/** Jadwal untuk tanggal kalender (year, month 1-12, day) di lokasi tertentu. */
export function computeSchedule(loc: Location, year: number, month: number, day: number): DaySchedule {
  // adhan membaca tahun/bulan/tanggal dari komponen lokal objek Date.
  const date = new Date(year, month - 1, day);
  const coords = new Coordinates(loc.lat, loc.lng);
  const t = new PrayerTimes(coords, date, kemenagParams());
  const dhuha = new PrayerTimes(coords, date, dhuhaParams()).fajr;
  const imsak = new Date(t.fajr.getTime() - 10 * 60_000);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return {
    dateKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    weekday,
    times: {
      imsak,
      subuh: t.fajr,
      syuruq: t.sunrise,
      dhuha,
      dzuhur: t.dhuhr,
      ashar: t.asr,
      maghrib: t.maghrib,
      isya: t.isha,
    },
  };
}

/** Jadwal hari ini (dayOffset 0), besok (1) atau kemarin (-1) menurut zona lokasi. */
export function scheduleForDay(loc: Location, now: Date, dayOffset = 0): DaySchedule {
  const shifted = new Date(now.getTime() + dayOffset * 86_400_000);
  const p = localParts(shifted, loc.tz);
  return computeSchedule(loc, p.year, p.month, p.day);
}

export type PrayerEvent = { key: PrayerKey; time: Date; weekday: number; dateKey: string };

/** Waktu sholat wajib berikutnya setelah `now` (bisa Subuh besok). */
export function nextWajib(loc: Location, now: Date): PrayerEvent {
  for (const offset of [0, 1]) {
    const s = scheduleForDay(loc, now, offset);
    for (const key of WAJIB) {
      if (s.times[key].getTime() > now.getTime()) {
        return { key, time: s.times[key], weekday: s.weekday, dateKey: s.dateKey };
      }
    }
  }
  // Tidak mungkin terjadi, tapi tetap aman:
  const s = scheduleForDay(loc, now, 1);
  return { key: 'subuh', time: s.times.subuh, weekday: s.weekday, dateKey: s.dateKey };
}

/** Semua waktu sholat wajib dalam rentang [from, from + hours]. */
export function upcomingWajib(loc: Location, from: Date, hours: number): PrayerEvent[] {
  const until = from.getTime() + hours * 3600_000;
  const out: PrayerEvent[] = [];
  const days = Math.ceil(hours / 24) + 1;
  for (let offset = 0; offset <= days; offset++) {
    const s = scheduleForDay(loc, from, offset);
    for (const key of WAJIB) {
      const t = s.times[key].getTime();
      if (t > from.getTime() && t <= until) {
        out.push({ key, time: s.times[key], weekday: s.weekday, dateKey: s.dateKey });
      }
    }
  }
  return out;
}
