import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

import { Focusable } from '../components/Focusable';
import { Marquee } from '../components/Marquee';
import { SlideImage } from '../components/SlideImage';
import { useNow } from '../hooks/useNow';
import { formatHijri, toHijri } from '../lib/hijri';
import { nextWajib, prayerLabel, PRAYER_ORDER, scheduleForDay } from '../lib/prayer';
import { formatDurasi, formatHM, formatTanggal, HARI, localParts } from '../lib/time';
import { useNav } from '../state/navigation';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

const SLIDE_INTERVAL_MS = 10_000;
/** Lebar kolom kiri (tanggal, jam) dan jarak ke slider — dipakai juga untuk meratakan header. */
const LEFT_COL_W = 397;
const SLIDER_GAP = 6;

/** Warna kartu jadwal: gradasi hijau tua -> hijau terang dari kiri ke kanan. */
function cardColor(i: number, n: number) {
  const a = [11, 90, 60];
  const b = [20, 168, 20];
  const t = n <= 1 ? 0 : i / (n - 1);
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function HomeScreen() {
  const { settings } = useSettings();
  const nav = useNav();
  const now = useNow();
  const loc = settings.location;

  const today = useMemo(
    () => scheduleForDay(loc, now, 0),
    // Hitung ulang hanya saat tanggal/lokasi berubah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loc, localParts(now, loc.tz).day],
  );
  const next = nextWajib(loc, now);
  const p = localParts(now, loc.tz);
  const hijri = toHijri(p.year, p.month, p.day, settings.hijriAdjust);

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Image source={require('../../assets/images/masjid-icon.png')} style={styles.logo} />
        </View>
        <View style={styles.masjidText}>
          <Text style={styles.masjidName} numberOfLines={1}>
            {settings.masjidName}
          </Text>
          <Text style={styles.masjidAddress} numberOfLines={1}>
            {settings.masjidAddress}
          </Text>
        </View>
        <Focusable
          preferred
          onPress={() => nav.push({ name: 'settings' })}
          style={styles.gear}
          focusStyle={styles.iconFocus}
          accessibilityLabel="Pengaturan"
        >
          <Ionicons name="settings-sharp" size={36} color="#1f5f8b" />
        </Focusable>
      </View>

      {/* Isi utama */}
      <View style={styles.main}>
        <View style={styles.left}>
          <Text style={styles.date}>{formatTanggal(now, loc.tz)}</Text>
          <Text style={styles.hijri}>
            {HARI[p.weekday]} {formatHijri(hijri)}
          </Text>
          <View style={styles.greenLine} />

          <View style={styles.clockCard}>
            <Text style={styles.clock}>{formatHM(now, loc.tz)}</Text>
          </View>

          <LinearGradient
            colors={['#0d6b3f', '#13a813']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.nextCard}
          >
            <Text style={styles.nextLabel}>Menuju {prayerLabel(next.key, next.weekday)}</Text>
            <Text style={styles.nextCountdown}>- {formatDurasi(next.time.getTime() - now.getTime())}</Text>
          </LinearGradient>

          <Text style={styles.verse} numberOfLines={4}>
            {settings.homeVerse.translation}
          </Text>
          <Text style={styles.verseRef}>
            TQS. {settings.homeVerse.surahName}: {settings.homeVerse.ayah}
          </Text>
        </View>

        <SlideShow />
      </View>

      {/* Jadwal sholat */}
      <View style={styles.prayerRow}>
        {PRAYER_ORDER.map((key, i) => {
          const isNext = key === next.key && next.dateKey === today.dateKey;
          return (
            <LinearGradient
              key={key}
              colors={[cardColor(i, PRAYER_ORDER.length), cardColor(i + 0.7, PRAYER_ORDER.length)]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.prayerCard, isNext && styles.prayerCardNext]}
            >
              <Text style={styles.prayerName}>{prayerLabel(key, today.weekday)}</Text>
              <Text style={styles.prayerTime}>{formatHM(today.times[key], loc.tz)}</Text>
            </LinearGradient>
          );
        })}
      </View>

      {/* Teks berjalan */}
      <View style={styles.footer}>
        <Marquee texts={settings.footerTexts} textStyle={styles.footerText} />
      </View>
    </View>
  );
}

/**
 * memo: Beranda menggambar ulang tiap detik (jam); slider tidak perlu ikut,
 * supaya animasi pudar tidak terganggu.
 */
const SlideShow = memo(function SlideShow() {
  const { settings } = useSettings();
  const slides = settings.slides;
  const [index, setIndex] = useState(0);
  const opacity = useRef(new Animated.Value(1)).current;
  const fadeStyle = useMemo(() => [StyleSheet.absoluteFill, { opacity }], [opacity]);

  useEffect(() => {
    if (slides.length <= 1) {
      opacity.setValue(1);
      return;
    }
    let alive = true;
    const id = setInterval(() => {
      Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => {
        if (!alive) return;
        setIndex((i) => (i + 1) % slides.length);
        Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }).start(({ finished }) => {
          // Bila animasi sempat terhenti, pastikan gambar tidak tertinggal redup.
          if (!finished) opacity.setValue(1);
        });
      });
    }, SLIDE_INTERVAL_MS);
    return () => {
      alive = false;
      clearInterval(id);
      opacity.setValue(1);
    };
  }, [slides.length, opacity]);

  const slide = slides.length ? slides[index % slides.length] : null;

  return (
    <View style={styles.slider}>
      {slide ? (
        <Animated.View style={fadeStyle}>
          <SlideImage image={slide.image} style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.65)']}
            style={styles.slideShade}
          />
          <View style={styles.slideText}>
            {!!slide.title && <Text style={styles.slideTitle}>{slide.title}</Text>}
            {!!slide.arabic && (
              <Text style={styles.slideArabic} numberOfLines={2}>
                {slide.arabic}
              </Text>
            )}
            {!!slide.text && (
              <Text style={styles.slideBody} numberOfLines={3}>
                {slide.text}
              </Text>
            )}
          </View>
        </Animated.View>
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.slideEmpty]}>
          <Text style={styles.slideEmptyText}>Belum ada gambar slider</Text>
        </View>
      )}
    </View>
  );
});

const textShadow = {
  textShadowColor: 'rgba(0,0,0,0.75)',
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 4,
};

const styles = StyleSheet.create({
  // Tinggi header (94) & baris jadwal tetap; area tengah (kolom kiri + slider)
  // mengisi sisa ruang, jadi layar selalu penuh di rasio layar apa pun.
  root: { flex: 1, backgroundColor: colors.homeBg, paddingBottom: 47 },

  // Logo & nama masjid rata kiri, sejajar dengan tepi kiri slider di bawahnya.
  header: {
    height: 94,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: LEFT_COL_W + SLIDER_GAP,
    gap: 12,
  },
  masjidText: { flex: 1, minWidth: 0, paddingRight: 110 },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  logo: { width: 46, height: 46 },
  masjidName: { fontFamily: fonts.bold, fontSize: 23, color: colors.text },
  masjidAddress: { fontFamily: fonts.regular, fontSize: 21, color: colors.textMuted, marginTop: 6 },
  gear: {
    position: 'absolute',
    right: 36,
    top: 20,
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  iconFocus: {
    borderColor: colors.focus,
    transform: [{ scale: 1.12 }],
    shadowColor: colors.focus,
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  main: { flex: 1, flexDirection: 'row', paddingTop: 8 },
  left: { width: LEFT_COL_W, paddingHorizontal: 6, alignItems: 'center' },
  date: { fontFamily: fonts.bold, fontSize: 23, color: colors.text, marginTop: 20 },
  hijri: { fontFamily: fonts.semibold, fontSize: 15, color: '#5d6d6f', marginTop: 8 },
  greenLine: { alignSelf: 'stretch', height: 4, backgroundColor: colors.green, marginTop: 12, borderRadius: 2 },
  clockCard: {
    width: 317,
    height: 112,
    marginTop: 14,
    borderRadius: 12,
    backgroundColor: '#f3f6f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clock: { fontFamily: fonts.bold, fontSize: 68, color: colors.green, paddingTop: 10 },
  nextCard: {
    width: 317,
    height: 107,
    marginTop: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextLabel: { fontFamily: fonts.bold, fontSize: 25, color: colors.white },
  nextCountdown: { fontFamily: fonts.bold, fontSize: 34, color: colors.white, marginTop: 6, letterSpacing: 1 },
  verse: {
    fontFamily: fonts.regular,
    fontSize: 19,
    lineHeight: 27,
    color: '#333',
    textAlign: 'center',
    marginTop: 18,
    paddingHorizontal: 28,
  },
  verseRef: { fontFamily: fonts.semibold, fontSize: 15, color: '#666', marginTop: 12 },

  slider: {
    flex: 1,
    marginLeft: SLIDER_GAP,
    marginRight: 13,
    marginBottom: 5,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#123',
  },
  slideShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 260 },
  slideText: { position: 'absolute', left: 28, right: 28, bottom: 42 },
  slideTitle: { fontFamily: fonts.bold, fontSize: 22, color: colors.white, ...textShadow },
  slideArabic: {
    fontFamily: fonts.arab,
    fontSize: 24,
    lineHeight: 44,
    color: colors.white,
    marginTop: 4,
    textAlign: 'left',
    writingDirection: 'rtl',
    ...textShadow,
  },
  slideBody: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 26, color: colors.white, marginTop: 6, ...textShadow },
  slideEmpty: { alignItems: 'center', justifyContent: 'center' },
  slideEmptyText: { fontFamily: fonts.semibold, fontSize: 22, color: '#ddd' },

  prayerRow: { flexDirection: 'row', gap: 4, paddingHorizontal: 8, marginTop: 13, height: 72 },
  prayerCard: {
    flex: 1,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  prayerCardNext: { borderColor: '#ffd54f' },
  prayerName: { fontFamily: fonts.bold, fontSize: 16, color: colors.white },
  prayerTime: { fontFamily: fonts.bold, fontSize: 18, color: colors.white, marginTop: 6 },

  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 36,
    backgroundColor: colors.white,
  },
  footerText: { fontFamily: fonts.bold, fontSize: 18, color: colors.greenFooter, paddingTop: 4 },
});
