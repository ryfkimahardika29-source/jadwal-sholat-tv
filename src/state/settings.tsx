/**
 * Semua pengaturan aplikasi disimpan di perangkat (AsyncStorage),
 * sehingga tetap ada walau TV dimatikan.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { Location } from '../lib/prayer';
import type { Verse } from '../lib/quran';

export type BuiltinImage = 'malam' | 'senja' | 'hijau';
export type SlideImage =
  | { kind: 'builtin'; key: BuiltinImage }
  | { kind: 'url'; uri: string }
  /** Gambar dari file/folder perangkat, disimpan terpisah (lihat lib/localImages). */
  | { kind: 'local'; id: string; name: string };

export type Slide = {
  id: string;
  image: SlideImage;
  title: string;
  arabic: string;
  text: string;
};

export type Settings = {
  masjidName: string;
  masjidAddress: string;
  location: Location;
  slides: Slide[];
  homeVerse: Verse;
  footerTexts: string[];
  /** Jeda antara selesai adzan dan iqamah (detik) */
  iqamahDelaySec: number;
  /** Lama layar adzan ditampilkan (detik) */
  adzanDurationSec: number;
  /** Lama layar hitam (hanya jam) setelah iqamah, selama sholat berjamaah (detik) */
  sholatDurationSec: number;
  /** Bunyi bip di detik-detik akhir iqamah (aplikasi tidak memutar suara adzan) */
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  /** Pengingat sebelum masuk waktu sholat (menit, 0 = mati) */
  reminderMinutes: number;
  /** Koreksi tanggal Hijriah (hari) */
  hijriAdjust: number;
};

export const DEFAULT_SETTINGS: Settings = {
  masjidName: 'Masjid Al-Ikhlas',
  masjidAddress: 'Jl. Contoh No. 123, Jakarta',
  location: { name: 'Jakarta', region: 'DKI Jakarta', lat: -6.1754, lng: 106.8272, tz: 7 },
  slides: [
    {
      id: 's1',
      image: { kind: 'builtin', key: 'malam' },
      title: "Ar-Ra'd : 28",
      arabic: 'الَّذِيْنَ اٰمَنُوْا وَتَطْمَىِٕنُّ قُلُوْبُهُمْ بِذِكْرِ اللّٰهِ ۗ اَلَا بِذِكْرِ اللّٰهِ تَطْمَىِٕنُّ الْقُلُوْبُ',
      text: '(Yaitu) orang-orang yang beriman dan hati mereka menjadi tenteram dengan mengingat Allah. Ingatlah, bahwa hanya dengan mengingat Allah hati akan selalu tenteram.',
    },
    {
      id: 's2',
      image: { kind: 'builtin', key: 'senja' },
      title: 'Al-Baqarah : 153',
      arabic: 'يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوا اسْتَعِيْنُوْا بِالصَّبْرِ وَالصَّلٰوةِ ۗ اِنَّ اللّٰهَ مَعَ الصّٰبِرِيْنَ',
      text: 'Wahai orang-orang yang beriman, mohonlah pertolongan (kepada Allah) dengan sabar dan salat. Sesungguhnya Allah beserta orang-orang yang sabar.',
    },
    {
      id: 's3',
      image: { kind: 'builtin', key: 'hijau' },
      title: 'Taha : 14',
      arabic: 'اِنَّنِيْٓ اَنَا اللّٰهُ لَآ اِلٰهَ اِلَّآ اَنَا۠ فَاعْبُدْنِيْۙ وَاَقِمِ الصَّلٰوةَ لِذِكْرِيْ',
      text: 'Sesungguhnya Aku adalah Allah, tidak ada tuhan selain Aku. Maka, sembahlah Aku dan tegakkanlah salat untuk mengingat-Ku.',
    },
  ],
  homeVerse: {
    surah: 93,
    ayah: 2,
    surahName: 'Ad-Duha',
    arabic: 'وَالَّيْلِ اِذَا سَجٰىۙ',
    translation: 'dan demi waktu malam apabila telah sunyi,',
  },
  footerTexts: [
    "Assalamu'alaikum warahmatullahi wabarakatuh",
    'Mohon matikan atau senyapkan HP saat sholat berjamaah',
    'Luruskan dan rapatkan shaf',
  ],
  iqamahDelaySec: 5 * 60,
  adzanDurationSec: 3 * 60,
  sholatDurationSec: 7 * 60,
  soundEnabled: true,
  notificationsEnabled: true,
  reminderMinutes: 10,
  hijriAdjust: 0,
};

const STORAGE_KEY = 'jadwal-sholat-tv/settings/v1';

type Ctx = {
  settings: Settings;
  loaded: boolean;
  update: (patch: Partial<Settings>) => void;
};

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings({ ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) });
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, loaded, update }), [settings, loaded, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings harus dipakai di dalam SettingsProvider');
  return ctx;
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
