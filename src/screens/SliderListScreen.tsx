import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Focusable } from '../components/Focusable';
import { SlideImage } from '../components/SlideImage';
import { BackChip } from '../components/ui';
import { pruneLocalImages } from '../lib/localImages';
import { useNav } from '../state/navigation';
import { useSettings, type Slide } from '../state/settings';
import { colors, fonts } from '../theme';

export function SliderListScreen() {
  const { settings, update } = useSettings();
  const nav = useNav();
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // Bersihkan gambar dari perangkat yang tidak lagi dipakai (slide dihapus / batal disimpan).
  useEffect(() => {
    pruneLocalImages(settings.slides.flatMap((s) => (s.image.kind === 'local' ? [s.image.id] : [])));
  }, [settings.slides]);

  const remove = (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id); // tekan sekali lagi untuk konfirmasi
      return;
    }
    update({ slides: settings.slides.filter((s) => s.id !== id) });
    setConfirmId(null);
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Kelola Konten Slider</Text>
        <Text style={styles.subtitle}>Atur gambar dan teks untuk tampilan beranda</Text>
        <BackChip side="right" style={styles.back} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.grid}>
          {settings.slides.map((slide, i) => (
            <SlideCard
              key={slide.id}
              slide={slide}
              preferred={i === 0}
              active={focusedId === slide.id}
              confirming={confirmId === slide.id}
              onFocusChange={(f) => {
                setFocusedId(f ? slide.id : null);
                if (!f && confirmId === slide.id) setConfirmId(null);
              }}
              onEdit={() => nav.push({ name: 'sliderEdit', id: slide.id })}
              onDelete={() => remove(slide.id)}
            />
          ))}
          {settings.slides.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Belum ada gambar. Tambahkan gambar baru di bawah.</Text>
            </View>
          )}
        </View>

        <Button
          title="+ Tambah Gambar Baru"
          color={colors.blue}
          preferred={settings.slides.length === 0}
          onPress={() => nav.push({ name: 'sliderEdit' })}
          style={styles.addBtn}
          textStyle={styles.addText}
        />
      </ScrollView>
    </View>
  );
}

function SlideCard({
  slide,
  active,
  confirming,
  preferred,
  onFocusChange,
  onEdit,
  onDelete,
}: {
  slide: Slide;
  active: boolean;
  confirming: boolean;
  preferred?: boolean;
  onFocusChange: (focused: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={[styles.card, active && styles.cardActive]}>
      <View style={styles.imageWrap}>
        <SlideImage image={slide.image} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={styles.imageShade} />
        <View style={styles.imageText}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {slide.title || 'Tanpa judul'}
          </Text>
          <Text style={styles.cardArabic} numberOfLines={1}>
            {slide.arabic || slide.text}
          </Text>
        </View>
        <Focusable
          onPress={onEdit}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          style={styles.pencil}
          focusStyle={styles.pencilFocus}
          accessibilityLabel="Ubah"
        >
          <Text style={styles.pencilIcon}>✏️</Text>
        </Focusable>
      </View>
      <View style={styles.actions}>
        <Focusable
          preferred={preferred}
          onPress={onEdit}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          style={[styles.action, { backgroundColor: '#4caf50' }]}
          focusStyle={styles.actionFocus}
        >
          <Text style={styles.actionText}>Edit</Text>
        </Focusable>
        <Focusable
          onPress={onDelete}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          style={[styles.action, { backgroundColor: confirming ? '#b71c1c' : colors.red }]}
          focusStyle={styles.actionFocus}
        >
          <Text style={styles.actionText}>{confirming ? 'Yakin hapus? Tekan lagi' : 'Hapus'}</Text>
        </Focusable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBgAlt },
  header: {
    paddingHorizontal: 26,
    paddingTop: 18,
    paddingBottom: 18,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#eceff1',
  },
  back: { top: 26 },
  title: { fontFamily: fonts.bold, fontSize: 34, color: colors.text },
  subtitle: { fontFamily: fonts.regular, fontSize: 20, color: colors.textMuted, marginTop: 8 },
  content: { paddingHorizontal: 30, paddingTop: 30, paddingBottom: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 22 },
  card: {
    width: 597,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 4,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardActive: {
    borderColor: colors.focus,
    shadowColor: colors.focus,
    shadowOpacity: 0.7,
    shadowRadius: 12,
  },
  imageWrap: { height: 186, borderRadius: 10, overflow: 'hidden', backgroundColor: '#ccc' },
  imageShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 100 },
  imageText: { position: 'absolute', left: 12, right: 12, bottom: 10 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.white },
  cardArabic: { fontFamily: fonts.arab, fontSize: 17, color: colors.white, marginTop: 2, textAlign: 'left' },
  pencil: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  pencilFocus: { borderColor: colors.focus, transform: [{ scale: 1.12 }] },
  pencilIcon: { fontSize: 22 },
  actions: { flexDirection: 'row', gap: 12, padding: 16 },
  action: {
    flex: 1,
    height: 52,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  actionFocus: { borderColor: colors.focus, transform: [{ scale: 1.04 }] },
  actionText: { fontFamily: fonts.semibold, fontSize: 19, color: colors.white, paddingTop: 3 },
  empty: {
    flex: 1,
    height: 160,
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#b0bec5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontFamily: fonts.regular, fontSize: 20, color: '#78909c' },
  addBtn: { marginTop: 40, height: 90, borderRadius: 14 },
  addText: { fontFamily: fonts.bold, fontSize: 25 },
});
