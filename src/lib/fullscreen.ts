/**
 * Mode layar penuh untuk versi web (Fullscreen API browser).
 * Di Android TV aplikasi sudah selalu layar penuh, jadi fungsi-fungsi ini
 * tidak melakukan apa-apa di sana.
 */
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export const fullscreenSupported =
  Platform.OS === 'web' && typeof document !== 'undefined' && !!document.documentElement?.requestFullscreen;

export function isFullscreen() {
  return fullscreenSupported && !!document.fullscreenElement;
}

export async function toggleFullscreen() {
  if (!fullscreenSupported) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    // Browser bisa menolak bila tidak dipicu oleh klik/tombol pengguna.
  }
}

/** Status layar penuh yang ikut berubah saat pengguna menekan Esc / F11. */
export function useFullscreen() {
  const [full, setFull] = useState(isFullscreen);
  useEffect(() => {
    if (!fullscreenSupported) return;
    const onChange = () => setFull(isFullscreen());
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  return full;
}
