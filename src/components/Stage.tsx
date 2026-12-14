import React, { createContext, useContext, useMemo } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';

import { STAGE_H, STAGE_W } from '../theme';

// Di browser, "overflow: hidden" masih bisa tergulir saat elemen difokuskan
// (keyboard/Tab). "clip" mencegahnya. Di Android TV cukup "hidden".
const clip = (Platform.OS === 'web' ? { overflow: 'clip' } : { overflow: 'hidden' }) as ViewStyle;

/**
 * Tinggi kanvas maksimal (16:10, seperti layar laptop/MacBook). Jendela yang
 * lebih tegak dari ini tidak membuat tampilan ikut memanjang (jadi "potret");
 * tampilan tetap wide dan diletakkan di tengah layar.
 */
const MAX_STAGE_H = Math.round((STAGE_W * 10) / 16); // 800

type StageSize = { width: number; height: number };
const StageSizeContext = createContext<StageSize>({ width: STAGE_W, height: STAGE_H });

/** Ukuran kanvas saat ini (dalam satuan desain, minimal 1280x720). */
export function useStageSize() {
  return useContext(StageSizeContext);
}

/**
 * Kanvas desain 1280x720 yang diskalakan agar pas di layar mana pun
 * (Android TV, TV 4K, monitor, browser).
 *
 * Bila layar lebih lebar dari 16:9, kanvas ikut melebar sehingga tidak ada
 * ruang kosong di kiri-kanan. Bila lebih tinggi, kanvas meninggi paling jauh
 * sampai 16:10; selebihnya tampilan tetap wide (tidak berubah jadi potret).
 * Ukuran huruf & elemen tetap sama.
 */
export function Stage({ children, background }: { children: React.ReactNode; background: string }) {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width / STAGE_W, height / STAGE_H) || 1;
  const size = useMemo<StageSize>(
    () => ({
      width: Math.max(STAGE_W, Math.ceil(width / scale)),
      height: Math.min(MAX_STAGE_H, Math.max(STAGE_H, Math.ceil(height / scale))),
    }),
    [width, height, scale],
  );
  return (
    <View style={[styles.outer, clip, { backgroundColor: background }]}>
      <View style={[clip, { width: size.width, height: size.height, transform: [{ scale }] }]}>
        <StageSizeContext.Provider value={size}>{children}</StageSizeContext.Provider>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
