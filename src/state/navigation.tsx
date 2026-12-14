/**
 * Navigasi sederhana berbasis tumpukan (stack). Tombol "Back" pada remote
 * Android TV (atau Esc / Backspace di keyboard versi web) akan kembali ke
 * layar sebelumnya.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';

export type Route =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'slider' }
  | { name: 'sliderEdit'; id?: string }
  | { name: 'verse' }
  | { name: 'masjid' }
  | { name: 'footer' }
  | { name: 'iqamahDelay' }
  | { name: 'location' }
  | { name: 'notif' };

type Nav = {
  route: Route;
  push: (r: Route) => void;
  pop: () => void;
  home: () => void;
  /** Sama seperti menekan tombol Back remote. Mengembalikan true bila ditangani. */
  back: () => boolean;
};

const NavContext = createContext<Nav | null>(null);

export function NavigationProvider({
  children,
  onBack,
}: {
  children: React.ReactNode;
  /** Dipanggil lebih dulu saat tombol Back ditekan; kembalikan true bila sudah ditangani. */
  onBack?: () => boolean;
}) {
  const [stack, setStack] = useState<Route[]>([{ name: 'home' }]);

  const push = useCallback((r: Route) => setStack((s) => [...s, r]), []);
  const pop = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const home = useCallback(() => setStack([{ name: 'home' }]), []);

  const back = useCallback(() => {
    if (onBack?.()) return true;
    if (stack.length > 1) {
      pop();
      return true;
    }
    return false; // di Beranda: biarkan sistem menutup aplikasi
  }, [stack.length, pop, onBack]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', back);
    return () => sub.remove();
  }, [back]);

  const value = useMemo(
    () => ({ route: stack[stack.length - 1], push, pop, home, back }),
    [stack, push, pop, home, back],
  );
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav() {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error('useNav harus dipakai di dalam NavigationProvider');
  return ctx;
}
