/**
 * Konversi Masehi -> Hijriah dengan algoritma kalender tabular (Kuwaiti).
 * Hasilnya bisa berbeda ±1 hari dari keputusan Kemenag (rukyat/hisab),
 * jadi tersedia pengaturan "Koreksi Hijriah" (hari) di menu Notifikasi & Suara.
 */

export const BULAN_HIJRIAH = [
  'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir',
  'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah',
];

/** Julian Day Number untuk tanggal Gregorian (siang hari). */
function julianDay(year: number, month: number, day: number) {
  let y = year;
  let m = month;
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524;
}

export type HijriDate = { day: number; month: number; year: number };

/** month: 1-12 (Masehi). Hasil month: 1-12 (Hijriah). */
export function toHijri(year: number, month: number, day: number, adjustDays = 0): HijriDate {
  const jd = julianDay(year, month, day) + adjustDays;
  const iyear = 10631 / 30;
  const epochCivil = 1948085;
  const shift1 = 8.01 / 60;

  let z = jd - epochCivil;
  const cyc = Math.floor(z / 10631);
  z -= 10631 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const iy = 30 * cyc + j;
  z -= Math.floor(j * iyear + shift1);
  let im = Math.floor((z + 28.5001) / 29.5);
  if (im === 13) im = 12;
  const id = z - Math.floor(29.5001 * im - 29);
  return { day: id, month: im, year: iy };
}

export function formatHijri(h: HijriDate) {
  return `${h.day} ${BULAN_HIJRIAH[h.month - 1]} ${h.year} H`;
}
