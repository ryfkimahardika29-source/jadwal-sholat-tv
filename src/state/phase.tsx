/**
 * Mesin status otomatis layar masjid:
 *
 *   normal (Beranda) ──[masuk waktu sholat]──> ADZAN ──[durasi adzan habis]──> IQAMAH
 *        ^                                                                       │ [jeda habis]
 *        └──────────────[durasi sholat habis]──── SHOLAT (layar hitam + jam) <───┘
 *
 * Dicek setiap detik berdasarkan jadwal sholat lokasi. Hari Jumat, Dzuhur
 * menjadi "Jumat" dan hitung mundur iqamah dilewati (ada khutbah), sehingga
 * layar hitam langsung tampil setelah adzan.
 * Aplikasi TIDAK memutar suara adzan: adzan dikumandangkan langsung oleh muadzin,
 * layar ini hanya penanda visual.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { nextWajib, prayerLabel, scheduleForDay, WAJIB, type PrayerKey } from '../lib/prayer';
import { localParts } from '../lib/time';
import { useSettings, type Settings } from './settings';

export type ActivePhase = {
  kind: 'adzan' | 'iqamah' | 'sholat';
  /** Id unik kejadian, mis. "2025-07-02-maghrib" */
  key: string;
  prayer: PrayerKey;
  label: string;
  start: number;
  end: number;
};
export type Phase = { kind: 'normal' } | ActivePhase;

/** Durasi saat mode simulasi (detik) */
export const SIM_ADZAN_SEC = 15;
export const SIM_IQAMAH_SEC = 30;
export const SIM_SHOLAT_SEC = 20;
const SIM_TOTAL_SEC = SIM_ADZAN_SEC + SIM_IQAMAH_SEC + SIM_SHOLAT_SEC;

type Simulation = { start: number; prayer: PrayerKey; weekday: number };

type Candidate = {
  key: string;
  prayer: PrayerKey;
  label: string;
  t: number;
  adzanEnd: number;
  iqEnd: number;
  sholatEnd: number;
};

function computePhase(now: number, s: Settings, sim: Simulation | null, dismissed: Set<string>): Phase {
  const candidates: Candidate[] = [];

  if (sim) {
    const adzanEnd = sim.start + SIM_ADZAN_SEC * 1000;
    const iqEnd = adzanEnd + SIM_IQAMAH_SEC * 1000;
    candidates.push({
      key: `simulasi-${sim.start}`,
      prayer: sim.prayer,
      label: prayerLabel(sim.prayer, sim.weekday),
      t: sim.start,
      adzanEnd,
      iqEnd,
      sholatEnd: iqEnd + SIM_SHOLAT_SEC * 1000,
    });
  }

  // Hari ini dan kemarin (untuk berjaga-jaga bila iqamah melewati tengah malam).
  for (const offset of [0, -1]) {
    const sch = scheduleForDay(s.location, new Date(now), offset);
    for (const prayer of WAJIB) {
      const t = sch.times[prayer].getTime();
      const adzanEnd = t + s.adzanDurationSec * 1000;
      const isJumat = prayer === 'dzuhur' && sch.weekday === 5;
      const iqEnd = adzanEnd + (isJumat ? 0 : s.iqamahDelaySec * 1000);
      candidates.push({
        key: `${sch.dateKey}-${prayer}`,
        prayer,
        label: prayerLabel(prayer, sch.weekday),
        t,
        adzanEnd,
        iqEnd,
        sholatEnd: iqEnd + s.sholatDurationSec * 1000,
      });
    }
  }

  for (const c of candidates) {
    if (now >= c.t && now < c.adzanEnd && !dismissed.has(`${c.key}:adzan`)) {
      return { kind: 'adzan', key: c.key, prayer: c.prayer, label: c.label, start: c.t, end: c.adzanEnd };
    }
    if (now >= c.adzanEnd && now < c.iqEnd && !dismissed.has(`${c.key}:iqamah`)) {
      return { kind: 'iqamah', key: c.key, prayer: c.prayer, label: c.label, start: c.adzanEnd, end: c.iqEnd };
    }
    if (now >= c.iqEnd && now < c.sholatEnd && !dismissed.has(`${c.key}:sholat`)) {
      return { kind: 'sholat', key: c.key, prayer: c.prayer, label: c.label, start: c.iqEnd, end: c.sholatEnd };
    }
  }
  return { kind: 'normal' };
}

const phaseId = (p: Phase) => (p.kind === 'normal' ? 'normal' : `${p.kind}:${p.key}`);

type Ctx = {
  phase: Phase;
  /** Tanggal hari ini di zona lokasi, mis. "2025-07-02" */
  dateKey: string;
  /** Jalankan simulasi Adzan (15 dtk) -> Iqamah (30 dtk) -> layar hitam (20 dtk) mulai sekarang. */
  simulate: () => void;
  /** Tutup layar Adzan/Iqamah yang sedang tampil. Mengembalikan true bila ada yang ditutup. */
  dismiss: () => boolean;
};

const PhaseContext = createContext<Ctx | null>(null);

export function PhaseProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const [sim, setSim] = useState<Simulation | null>(null);
  const dismissed = useRef(new Set<string>());
  const [phase, setPhase] = useState<Phase>({ kind: 'normal' });
  const [dateKey, setDateKey] = useState('');
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const evaluate = useCallback(() => {
    const now = Date.now();
    const next = computePhase(now, settings, sim, dismissed.current);
    if (phaseId(next) !== phaseId(phaseRef.current)) setPhase(next);
    if (sim && now >= sim.start + SIM_TOTAL_SEC * 1000) setSim(null);
    const p = localParts(new Date(now), settings.location.tz);
    setDateKey(`${p.year}-${p.month}-${p.day}`);
  }, [settings, sim]);

  useEffect(() => {
    evaluate();
    const id = setInterval(evaluate, 1000);
    return () => clearInterval(id);
  }, [evaluate]);

  const simulate = useCallback(() => {
    const now = new Date();
    const next = nextWajib(settings.location, now);
    setSim({ start: now.getTime(), prayer: next.key, weekday: next.weekday });
  }, [settings.location]);

  const dismiss = useCallback(() => {
    const p = phaseRef.current;
    if (p.kind === 'normal') return false;
    dismissed.current.add(`${p.key}:${p.kind}`);
    setPhase({ kind: 'normal' });
    return true;
  }, []);

  // Simulasi baru langsung dievaluasi agar layar Adzan muncul tanpa jeda.
  useEffect(() => {
    if (sim) evaluate();
  }, [sim, evaluate]);

  const value = useMemo(() => ({ phase, dateKey, simulate, dismiss }), [phase, dateKey, simulate, dismiss]);
  return (
    <PhaseContext.Provider value={value}>
      {children}
    </PhaseContext.Provider>
  );
}

export function usePhase() {
  const ctx = useContext(PhaseContext);
  if (!ctx) throw new Error('usePhase harus dipakai di dalam PhaseProvider');
  return ctx;
}
