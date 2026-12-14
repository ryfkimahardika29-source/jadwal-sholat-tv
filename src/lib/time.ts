/**
 * Utilitas waktu.
 *
 * Semua jam ditampilkan dalam zona waktu LOKASI masjid (WIB/WITA/WIT),
 * bukan zona waktu perangkat. Indonesia tidak memakai DST, jadi cukup
 * menggeser waktu UTC dengan offset jam (7, 8 atau 9).
 */

export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Komponen tanggal/jam di zona lokasi (offset dalam jam). */
export function localParts(date: Date, tzOffset: number) {
  const x = new Date(date.getTime() + tzOffset * 3600_000);
  return {
    year: x.getUTCFullYear(),
    month: x.getUTCMonth() + 1,
    day: x.getUTCDate(),
    weekday: x.getUTCDay(),
    hours: x.getUTCHours(),
    minutes: x.getUTCMinutes(),
    seconds: x.getUTCSeconds(),
  };
}

/** "HH:MM" di zona lokasi. */
export function formatHM(date: Date, tzOffset: number) {
  const p = localParts(date, tzOffset);
  return `${pad2(p.hours)}:${pad2(p.minutes)}`;
}

/** "Rabu, 02 Juli 2025" */
export function formatTanggal(date: Date, tzOffset: number) {
  const p = localParts(date, tzOffset);
  return `${HARI[p.weekday]}, ${pad2(p.day)} ${BULAN[p.month - 1]} ${p.year}`;
}

/** Durasi (ms) -> "HH:MM:SS" */
export function formatDurasi(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

/** Durasi (ms) -> "MM:SS" (dibulatkan ke atas agar hitung mundur berakhir tepat di 00:00) */
export function formatMenitDetik(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

/** Label zona waktu Indonesia. */
export function labelZona(tzOffset: number) {
  if (tzOffset === 7) return 'WIB';
  if (tzOffset === 8) return 'WITA';
  if (tzOffset === 9) return 'WIT';
  return `UTC${tzOffset >= 0 ? '+' : ''}${tzOffset}`;
}
