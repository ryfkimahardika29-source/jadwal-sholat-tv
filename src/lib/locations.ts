/**
 * Daftar lokasi bawaan (bisa dipakai tanpa internet) + pencarian online
 * melalui Open-Meteo Geocoding API (gratis, tanpa API key).
 */
import type { Location } from './prayer';

const WIB = 7;
const WITA = 8;
const WIT = 9;

export const KOTA: Location[] = [
  // WIB
  { name: 'Banda Aceh', region: 'Aceh', lat: 5.5483, lng: 95.3238, tz: WIB },
  { name: 'Medan', region: 'Sumatera Utara', lat: 3.5952, lng: 98.6722, tz: WIB },
  { name: 'Padang', region: 'Sumatera Barat', lat: -0.9471, lng: 100.4172, tz: WIB },
  { name: 'Pekanbaru', region: 'Riau', lat: 0.5071, lng: 101.4478, tz: WIB },
  { name: 'Batam', region: 'Kepulauan Riau', lat: 1.0456, lng: 104.0305, tz: WIB },
  { name: 'Tanjung Pinang', region: 'Kepulauan Riau', lat: 0.9186, lng: 104.4554, tz: WIB },
  { name: 'Jambi', region: 'Jambi', lat: -1.6101, lng: 103.6131, tz: WIB },
  { name: 'Palembang', region: 'Sumatera Selatan', lat: -2.9761, lng: 104.7754, tz: WIB },
  { name: 'Bengkulu', region: 'Bengkulu', lat: -3.7928, lng: 102.2608, tz: WIB },
  { name: 'Bandar Lampung', region: 'Lampung', lat: -5.3971, lng: 105.2668, tz: WIB },
  { name: 'Pangkalpinang', region: 'Kepulauan Bangka Belitung', lat: -2.1316, lng: 106.1169, tz: WIB },
  { name: 'Jakarta', region: 'DKI Jakarta', lat: -6.1754, lng: 106.8272, tz: WIB },
  { name: 'Bogor', region: 'Jawa Barat', lat: -6.5971, lng: 106.806, tz: WIB },
  { name: 'Depok', region: 'Jawa Barat', lat: -6.4025, lng: 106.7942, tz: WIB },
  { name: 'Bekasi', region: 'Jawa Barat', lat: -6.2383, lng: 106.9756, tz: WIB },
  { name: 'Bandung', region: 'Jawa Barat', lat: -6.9175, lng: 107.6191, tz: WIB },
  { name: 'Cirebon', region: 'Jawa Barat', lat: -6.732, lng: 108.5523, tz: WIB },
  { name: 'Tasikmalaya', region: 'Jawa Barat', lat: -7.3274, lng: 108.2207, tz: WIB },
  { name: 'Tangerang', region: 'Banten', lat: -6.1783, lng: 106.6319, tz: WIB },
  { name: 'Serang', region: 'Banten', lat: -6.12, lng: 106.1503, tz: WIB },
  { name: 'Semarang', region: 'Jawa Tengah', lat: -6.9667, lng: 110.4167, tz: WIB },
  { name: 'Surakarta (Solo)', region: 'Jawa Tengah', lat: -7.5755, lng: 110.8243, tz: WIB },
  { name: 'Purwokerto', region: 'Jawa Tengah', lat: -7.4245, lng: 109.2302, tz: WIB },
  { name: 'Yogyakarta', region: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695, tz: WIB },
  { name: 'Surabaya', region: 'Jawa Timur', lat: -7.2575, lng: 112.7521, tz: WIB },
  { name: 'Malang', region: 'Jawa Timur', lat: -7.9666, lng: 112.6326, tz: WIB },
  { name: 'Kediri', region: 'Jawa Timur', lat: -7.8166, lng: 112.0118, tz: WIB },
  { name: 'Jember', region: 'Jawa Timur', lat: -8.1724, lng: 113.7006, tz: WIB },
  { name: 'Pontianak', region: 'Kalimantan Barat', lat: -0.0263, lng: 109.3425, tz: WIB },
  { name: 'Palangka Raya', region: 'Kalimantan Tengah', lat: -2.2161, lng: 113.9135, tz: WIB },
  // WITA
  { name: 'Denpasar', region: 'Bali', lat: -8.6705, lng: 115.2126, tz: WITA },
  { name: 'Mataram', region: 'Nusa Tenggara Barat', lat: -8.5833, lng: 116.1167, tz: WITA },
  { name: 'Kupang', region: 'Nusa Tenggara Timur', lat: -10.1772, lng: 123.607, tz: WITA },
  { name: 'Banjarmasin', region: 'Kalimantan Selatan', lat: -3.3194, lng: 114.5908, tz: WITA },
  { name: 'Samarinda', region: 'Kalimantan Timur', lat: -0.5022, lng: 117.1536, tz: WITA },
  { name: 'Balikpapan', region: 'Kalimantan Timur', lat: -1.2379, lng: 116.8529, tz: WITA },
  { name: 'Tanjung Selor', region: 'Kalimantan Utara', lat: 2.8375, lng: 117.3653, tz: WITA },
  { name: 'Makassar', region: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327, tz: WITA },
  { name: 'Mamuju', region: 'Sulawesi Barat', lat: -2.6748, lng: 118.8885, tz: WITA },
  { name: 'Palu', region: 'Sulawesi Tengah', lat: -0.8917, lng: 119.8707, tz: WITA },
  { name: 'Kendari', region: 'Sulawesi Tenggara', lat: -3.9985, lng: 122.5129, tz: WITA },
  { name: 'Gorontalo', region: 'Gorontalo', lat: 0.5435, lng: 123.0568, tz: WITA },
  { name: 'Manado', region: 'Sulawesi Utara', lat: 1.4748, lng: 124.8421, tz: WITA },
  // WIT
  { name: 'Ambon', region: 'Maluku', lat: -3.6954, lng: 128.1814, tz: WIT },
  { name: 'Ternate', region: 'Maluku Utara', lat: 0.7893, lng: 127.377, tz: WIT },
  { name: 'Sofifi', region: 'Maluku Utara', lat: 0.7372, lng: 127.5588, tz: WIT },
  { name: 'Sorong', region: 'Papua Barat Daya', lat: -0.8762, lng: 131.2558, tz: WIT },
  { name: 'Manokwari', region: 'Papua Barat', lat: -0.8615, lng: 134.062, tz: WIT },
  { name: 'Nabire', region: 'Papua Tengah', lat: -3.3664, lng: 135.4964, tz: WIT },
  { name: 'Jayapura', region: 'Papua', lat: -2.5337, lng: 140.7181, tz: WIT },
  { name: 'Merauke', region: 'Papua Selatan', lat: -8.4932, lng: 140.4018, tz: WIT },
];

export function searchLocal(query: string): Location[] {
  const q = query.trim().toLowerCase();
  if (!q) return KOTA;
  return KOTA.filter(
    (k) => k.name.toLowerCase().includes(q) || (k.region ?? '').toLowerCase().includes(q),
  );
}

const TZ_OFFSET: Record<string, number> = {
  'Asia/Jakarta': WIB,
  'Asia/Pontianak': WIB,
  'Asia/Makassar': WITA,
  'Asia/Jayapura': WIT,
};

type GeoResult = {
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  admin1?: string;
  admin2?: string;
};

/** Cari kota/kabupaten/kecamatan di Indonesia secara online. */
export async function searchOnline(query: string, signal?: AbortSignal): Promise<Location[]> {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search?count=15&language=id&countryCode=ID&name=' +
    encodeURIComponent(query.trim());
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { results?: GeoResult[] };
  return (json.results ?? [])
    .filter((r) => r.timezone && TZ_OFFSET[r.timezone] !== undefined)
    .map((r) => ({
      name: r.name,
      region: [r.admin2, r.admin1].filter(Boolean).join(', '),
      lat: Math.round(r.latitude * 10000) / 10000,
      lng: Math.round(r.longitude * 10000) / 10000,
      tz: TZ_OFFSET[r.timezone!],
    }));
}
