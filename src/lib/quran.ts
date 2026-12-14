/**
 * Ambil ayat Al-Qur'an (teks Arab + terjemahan Kemenag) dari API equran.id.
 */

export type Verse = {
  surah: number;
  ayah: number;
  surahName: string;
  arabic: string;
  translation: string;
};

type SurahResponse = {
  code: number;
  data?: {
    nomor: number;
    namaLatin: string;
    jumlahAyat: number;
    ayat: { nomorAyat: number; teksArab: string; teksIndonesia: string }[];
  };
};

export async function fetchVerse(surah: number, ayah: number): Promise<Verse> {
  if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
    throw new Error('Nomor surah harus 1 sampai 114.');
  }
  if (!Number.isInteger(ayah) || ayah < 1) {
    throw new Error('Nomor ayat tidak valid.');
  }
  let res: Response;
  try {
    res = await fetch(`https://equran.id/api/v2/surat/${surah}`);
  } catch {
    throw new Error('Tidak bisa terhubung ke internet. Periksa koneksi TV Anda.');
  }
  if (!res.ok) throw new Error(`Gagal mengambil data (HTTP ${res.status}).`);
  const json = (await res.json()) as SurahResponse;
  const d = json.data;
  if (!d) throw new Error('Data surah tidak ditemukan.');
  if (ayah > d.jumlahAyat) {
    throw new Error(`Surah ${d.namaLatin} hanya memiliki ${d.jumlahAyat} ayat.`);
  }
  const a = d.ayat.find((x) => x.nomorAyat === ayah);
  if (!a) throw new Error('Ayat tidak ditemukan.');
  return {
    surah,
    ayah,
    surahName: d.namaLatin,
    arabic: a.teksArab.trim(),
    translation: a.teksIndonesia.trim(),
  };
}
