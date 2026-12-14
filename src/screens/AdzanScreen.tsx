import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import type { ActivePhase } from '../state/phase';
import { colors, fonts } from '../theme';

const BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';
const DOA_ADZAN = 'اللّٰهُمَّ رَبَّ هٰذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ';

/** Layar penuh yang tampil otomatis saat masuk waktu sholat. */
export function AdzanScreen({ phase }: { phase: ActivePhase }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  // Dibuat sekali saja agar animasi tidak terputus saat layar digambar ulang.
  const titleStyle = useMemo(
    () => [styles.title, { transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }],
    [pulse],
  );

  return (
    <View style={styles.root}>
      <Ionicons name="sparkles" size={40} color={colors.gold} style={styles.sparkTop} />
      <View style={styles.sparkBottom}>
        <Ionicons name="sparkles-outline" size={26} color="#c9a227" />
        <Ionicons name="sparkles-outline" size={26} color="#c9a227" />
        <Ionicons name="sparkles-outline" size={26} color="#c9a227" />
      </View>

      <Text style={styles.bismillah}>{BISMILLAH}</Text>
      <Animated.Text style={titleStyle}>ADZAN</Animated.Text>
      <Text style={styles.subtitle}>Waktu {phase.label} Telah Tiba</Text>

      <View style={styles.divider}>
        <Ionicons name="moon" size={26} color={colors.gold} style={styles.moonLeft} />
        <View style={styles.dividerLine} />
        <Ionicons name="moon" size={26} color={colors.gold} style={styles.moonRight} />
      </View>

      <Text style={styles.doa}>{DOA_ADZAN}</Text>
      <Text style={styles.doaArti}>
        "Ya Allah, Tuhan yang memiliki panggilan yang sempurna ini dan shalat yang telah didirikan..."
      </Text>

      <View style={styles.pill}>
        <Text style={styles.pillText}>Mari segera bersiap untuk menunaikan ibadah shalat</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#474747', alignItems: 'center', paddingTop: 70 },
  sparkTop: { position: 'absolute', right: 86, top: 156 },
  sparkBottom: { position: 'absolute', left: 64, bottom: 64, flexDirection: 'row', gap: 4 },
  bismillah: { fontFamily: fonts.arabBold, fontSize: 30, color: colors.gold, lineHeight: 56 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 52,
    color: colors.white,
    letterSpacing: 2,
    marginTop: 40,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 2, height: 3 },
    textShadowRadius: 6,
  },
  subtitle: {
    fontFamily: fonts.bold,
    fontSize: 38,
    color: colors.gold,
    marginTop: 18,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 4,
  },
  divider: { flexDirection: 'row', alignItems: 'center', marginTop: 52, gap: 14 },
  dividerLine: { width: 134, height: 3, backgroundColor: colors.gold, borderRadius: 2 },
  moonLeft: { transform: [{ rotate: '60deg' }] },
  moonRight: { transform: [{ rotate: '60deg' }] },
  doa: { fontFamily: fonts.arabBold, fontSize: 28, color: colors.white, marginTop: 40, lineHeight: 54 },
  doaArti: { fontStyle: 'italic', fontSize: 21, color: '#d6d6d6', marginTop: 10 },
  pill: {
    marginTop: 34,
    backgroundColor: '#333333',
    borderRadius: 10,
    paddingHorizontal: 30,
    paddingVertical: 16,
  },
  pillText: { fontFamily: fonts.semibold, fontSize: 23, color: colors.white, paddingTop: 3 },
});
