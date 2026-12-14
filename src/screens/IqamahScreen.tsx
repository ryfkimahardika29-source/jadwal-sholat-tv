import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import React, { useEffect, useRef } from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';

import { useNow } from '../hooks/useNow';
import { formatMenitDetik } from '../lib/time';
import type { ActivePhase } from '../state/phase';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

const BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';
const AYAT = 'اِنَّ الصَّلٰوةَ كَانَتْ عَلَى الْمُؤْمِنِيْنَ كِتٰبًا مَّوْقُوْتًا';
/** Detik terakhir ketika tampilan berubah merah. */
const WARNING_SEC = 10;
/** Bunyi "bip" pada detik-detik terakhir. */
const BEEP_SEC = 5;

/** Hitung mundur menuju iqamah, tampil otomatis setelah layar adzan. */
export function IqamahScreen({ phase }: { phase: ActivePhase }) {
  const now = useNow(250).getTime();
  const { settings } = useSettings();
  const beep = useAudioPlayer(require('../../assets/sounds/beep.wav'));
  const lastBeep = useRef<number | null>(null);

  const total = phase.end - phase.start;
  const remaining = Math.max(0, phase.end - now);
  const remainingSec = Math.ceil(remaining / 1000);
  const warning = remainingSec <= WARNING_SEC;
  const progress = total > 0 ? Math.min(1, Math.max(0, (now - phase.start) / total)) : 1;

  useEffect(() => {
    if (!settings.soundEnabled) return;
    if (remainingSec >= 1 && remainingSec <= BEEP_SEC && lastBeep.current !== remainingSec) {
      lastBeep.current = remainingSec;
      try {
        beep.seekTo(0);
        beep.play();
      } catch {
        // abaikan (mis. autoplay diblokir browser)
      }
    }
  }, [remainingSec, settings.soundEnabled, beep]);

  return (
    <ImageBackground source={require('../../assets/images/iqamah-bg.jpg')} style={styles.root} imageStyle={styles.bgImage} resizeMode="cover">
      <Ionicons name="sparkles" size={30} color={colors.gold} style={styles.sparkTop} />
      <Ionicons name="moon" size={26} color={colors.gold} style={styles.moonBottom} />

      <Text style={styles.bismillah}>{BISMILLAH}</Text>
      <Text style={styles.title}>IQAMAH</Text>
      <Text style={styles.subtitle}>Shalat {phase.label}</Text>

      <View style={[styles.countBox, warning && styles.countBoxWarning]}>
        <Text style={styles.countText}>{formatMenitDetik(remaining)}</Text>
        <Text style={styles.countLabel}>{warning ? 'Bersiap untuk Iqamah!' : 'Menuju Iqamah'}</Text>
      </View>

      {warning && (
        <View style={styles.alert}>
          <Text style={styles.alertText}>🔔 Iqamah segera dimulai! 🔊</Text>
        </View>
      )}

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Ionicons name="moon" size={20} color={colors.gold} style={{ transform: [{ rotate: '60deg' }] }} />
        <View style={styles.dividerLine} />
      </View>

      <Text style={styles.ayat}>{AYAT}</Text>
      <Text style={styles.arti}>
        "Sesungguhnya shalat itu adalah fardhu yang ditentukan waktunya atas orang-orang yang beriman"
      </Text>
      <Text style={styles.ref}>QS. An-Nisa: 103</Text>

      <View style={styles.tips}>
        <Text style={styles.tipsTitle}>Persiapkan Diri Untuk Shalat</Text>
        <Text style={styles.tipsBody}>Ambil wudhu • Hadap kiblat • Niatkan dengan khusyu</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${progress * 100}%`, backgroundColor: warning ? '#ef4444' : colors.gold },
          ]}
        />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', paddingTop: 22, backgroundColor: '#0d2614' },
  bgImage: { width: '100%', height: '100%' },
  sparkTop: { position: 'absolute', right: 70, top: 96 },
  moonBottom: { position: 'absolute', left: 66, top: 548, transform: [{ rotate: '60deg' }] },
  bismillah: { fontFamily: fonts.arabBold, fontSize: 24, color: colors.gold, lineHeight: 46 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 42,
    color: colors.white,
    letterSpacing: 2,
    marginTop: 12,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 2, height: 3 },
    textShadowRadius: 6,
  },
  subtitle: { fontFamily: fonts.bold, fontSize: 30, color: '#8fe58f', marginTop: 8 },
  countBox: {
    width: 274,
    height: 168,
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: colors.gold,
    backgroundColor: 'rgba(10,15,10,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBoxWarning: {
    width: 322,
    borderColor: '#ff5a5a',
    backgroundColor: 'rgba(140,0,0,0.9)',
    shadowColor: '#ff3b3b',
    shadowOpacity: 0.9,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  countText: { fontFamily: fonts.bold, fontSize: 66, color: colors.gold, letterSpacing: 2, paddingTop: 12 },
  countLabel: { fontFamily: fonts.semibold, fontSize: 21, color: colors.white, marginTop: 4 },
  alert: {
    marginTop: 18,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ef4444',
    backgroundColor: 'rgba(239,68,68,0.18)',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  alertText: { fontFamily: fonts.bold, fontSize: 21, color: '#ff4d4d', paddingTop: 2 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 20 },
  dividerLine: { width: 68, height: 3, backgroundColor: colors.gold, borderRadius: 2 },
  ayat: { fontFamily: fonts.arabBold, fontSize: 24, color: colors.white, marginTop: 14, lineHeight: 46 },
  arti: { fontStyle: 'italic', fontSize: 17, color: '#e6e6e6', marginTop: 4 },
  ref: { fontFamily: fonts.bold, fontSize: 14, color: colors.gold, marginTop: 10 },
  tips: {
    marginTop: 18,
    width: 446,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#7cd67c',
    backgroundColor: 'rgba(16,80,16,0.78)',
    alignItems: 'center',
    paddingVertical: 14,
  },
  tipsTitle: { fontFamily: fonts.bold, fontSize: 20, color: '#8fe58f' },
  tipsBody: { fontFamily: fonts.regular, fontSize: 17, color: colors.white, marginTop: 8 },
  progressTrack: {
    position: 'absolute',
    left: 40,
    right: 40,
    bottom: 26,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
  },
  progressFill: { height: 6, borderRadius: 3 },
});
