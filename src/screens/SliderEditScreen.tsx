import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Focusable, Input } from '../components/Focusable';
import { BUILTIN_IMAGES, BUILTIN_LABEL, SlideImage } from '../components/SlideImage';
import { BackChip, Label } from '../components/ui';
import { pickAndStoreImage, pickImageSupported } from '../lib/localImages';
import { fetchVerse } from '../lib/quran';
import { useNav } from '../state/navigation';
import { newId, useSettings, type BuiltinImage, type Slide, type SlideImage as SlideImageRef } from '../state/settings';
import { colors, fonts } from '../theme';

export function SliderEditScreen({ id }: { id?: string }) {
  const { settings, update } = useSettings();
  const nav = useNav();
  const existing = settings.slides.find((s) => s.id === id);

  const [image, setImage] = useState<SlideImageRef>(existing?.image ?? { kind: 'builtin', key: 'malam' });
  const [url, setUrl] = useState(existing?.image.kind === 'url' ? existing.image.uri : '');
  const [title, setTitle] = useState(existing?.title ?? 'Judul Baru');
  const [arabic, setArabic] = useState(existing?.arabic ?? '');
  const [text, setText] = useState(existing?.text ?? '');
  const [surah, setSurah] = useState('');
  const [ayah, setAyah] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [picking, setPicking] = useState(false);
  const [pickMsg, setPickMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const pickFromDevice = async () => {
    setPicking(true);
    setPickMsg(null);
    try {
      const picked = await pickAndStoreImage();
      if (picked) {
        setImage({ kind: 'local', id: picked.id, name: picked.name });
        setPickMsg({ ok: true, text: `Dipakai: ${picked.name}` });
      }
    } catch (e) {
      setPickMsg({ ok: false, text: (e as Error).message });
    } finally {
      setPicking(false);
    }
  };

  const applyUrl = () => {
    const u = url.trim();
    if (!/^https?:\/\//i.test(u)) {
      setMessage({ ok: false, text: 'URL gambar harus diawali http:// atau https://' });
      return;
    }
    setImage({ kind: 'url', uri: u });
    setMessage({ ok: true, text: 'Gambar dari URL dipakai.' });
  };

  const loadVerse = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const v = await fetchVerse(Number(surah), Number(ayah));
      setTitle(`${v.surahName} : ${v.ayah}`);
      setArabic(v.arabic);
      setText(v.translation);
      setMessage({ ok: true, text: `Ayat ${v.surahName} : ${v.ayah} berhasil diambil.` });
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const save = () => {
    const slide: Slide = {
      id: existing?.id ?? newId(),
      image,
      title: title.trim(),
      arabic: arabic.trim(),
      text: text.trim(),
    };
    const slides = existing
      ? settings.slides.map((s) => (s.id === existing.id ? slide : s))
      : [...settings.slides, slide];
    update({ slides });
    nav.pop();
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{existing ? 'Edit Konten Slider' : 'Tambah Gambar Baru'}</Text>
        <BackChip side="right" style={styles.back} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.left}>
          <View style={styles.preview}>
            <SlideImage image={image} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.65)']} style={styles.previewShade} />
            <View style={styles.previewText}>
              <Text style={styles.pvTitle} numberOfLines={1}>{title}</Text>
              <Text style={styles.pvArabic} numberOfLines={1}>{arabic}</Text>
              <Text style={styles.pvBody} numberOfLines={2}>{text}</Text>
            </View>
          </View>

          <Label>Gambar bawaan</Label>
          <View style={styles.thumbs}>
            {(Object.keys(BUILTIN_IMAGES) as BuiltinImage[]).map((key, i) => {
              const selected = image.kind === 'builtin' && image.key === key;
              return (
                <Focusable
                  key={key}
                  preferred={i === 0}
                  onPress={() => setImage({ kind: 'builtin', key })}
                  style={[styles.thumb, selected && styles.thumbSelected]}
                  focusStyle={styles.thumbFocus}
                >
                  <SlideImage image={{ kind: 'builtin', key }} style={styles.thumbImg} />
                  <Text style={styles.thumbLabel}>{BUILTIN_LABEL[key]}</Text>
                </Focusable>
              );
            })}
          </View>

          {pickImageSupported && (
            <>
              <Label>Atau gambar dari perangkat (file / folder)</Label>
              <View style={styles.row}>
                <Button
                  title={picking ? 'Membuka...' : '📁  Pilih dari Perangkat'}
                  onPress={pickFromDevice}
                  disabled={picking}
                  color={colors.greenDark}
                  style={{ width: 290 }}
                />
                <Text
                  style={[styles.pickInfo, pickMsg && !pickMsg.ok && { color: colors.red }]}
                  numberOfLines={2}
                >
                  {pickMsg?.text ??
                    (image.kind === 'local' ? `Dipakai: ${image.name}` : 'JPG / PNG / WebP, otomatis diperkecil')}
                </Text>
              </View>
            </>
          )}

          <Label>Atau gambar dari internet (URL)</Label>
          <View style={styles.row}>
            <Input
              value={url}
              onChangeText={setUrl}
              placeholder="https://contoh.com/gambar.jpg"
              autoCapitalize="none"
              style={{ flex: 1, minWidth: 0 }}
            />
            <Button title="Pakai" onPress={applyUrl} color={colors.blue} style={{ width: 120 }} />
          </View>
        </View>

        <View style={styles.right}>
          <Label>Ambil otomatis dari Al-Qur'an (opsional)</Label>
          <View style={styles.row}>
            <Input value={surah} onChangeText={setSurah} placeholder="Surah (1-114)" keyboardType="number-pad" maxLength={3} style={{ flex: 1, minWidth: 0 }} />
            <Input value={ayah} onChangeText={setAyah} placeholder="Ayat" keyboardType="number-pad" maxLength={3} style={{ flex: 1, minWidth: 0 }} />
            <Button title="Ambil Ayat" onPress={loadVerse} disabled={loading || !surah || !ayah} style={{ width: 180, paddingHorizontal: 10 }} />
          </View>
          {loading && <ActivityIndicator color={colors.green} style={{ marginTop: 10 }} />}
          {message && <Text style={[styles.msg, { color: message.ok ? colors.green : colors.red }]}>{message.text}</Text>}

          <Label>Judul</Label>
          <Input value={title} onChangeText={setTitle} placeholder="Mis. Al-Baqarah : 153" style={{ marginBottom: 18 }} />

          <Label>Teks Arab</Label>
          <Input value={arabic} onChangeText={setArabic} placeholder="Teks Arab (boleh kosong)" style={styles.arabInput} />

          <Label>Terjemahan / Keterangan</Label>
          <Input
            value={text}
            onChangeText={setText}
            placeholder="Terjemahan atau keterangan"
            multiline
            style={styles.multi}
          />

          <View style={[styles.row, { marginTop: 22 }]}>
            <Button title="Batal" color={colors.greySoftButton} onPress={nav.pop} style={{ flex: 1 }} />
            <Button title="Simpan" onPress={save} style={{ flex: 1 }} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBgAlt },
  header: {
    height: 80,
    justifyContent: 'center',
    paddingHorizontal: 30,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#eceff1',
  },
  back: { top: 20 },
  headerTitle: { fontFamily: fonts.bold, fontSize: 30, color: colors.text, paddingTop: 4 },
  content: { flexDirection: 'row', gap: 30, padding: 30 },
  left: { width: 540 },
  right: { flex: 1 },
  preview: { height: 300, borderRadius: 14, overflow: 'hidden', marginBottom: 22, backgroundColor: '#ccc' },
  previewShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 160 },
  previewText: { position: 'absolute', left: 18, right: 18, bottom: 16 },
  pvTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.white },
  pvArabic: { fontFamily: fonts.arab, fontSize: 19, color: colors.white, textAlign: 'left' },
  pvBody: { fontFamily: fonts.semibold, fontSize: 15, color: colors.white, marginTop: 2 },
  thumbs: { flexDirection: 'row', gap: 14, marginBottom: 22 },
  thumb: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: 'transparent',
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  thumbSelected: { borderColor: colors.green },
  thumbFocus: { borderColor: colors.focus, transform: [{ scale: 1.05 }] },
  thumbImg: { height: 84, width: '100%' },
  thumbLabel: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text, textAlign: 'center', paddingVertical: 6 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 18 },
  msg: { fontFamily: fonts.semibold, fontSize: 17, marginBottom: 14, marginTop: -6 },
  pickInfo: { flex: 1, minWidth: 0, fontFamily: fonts.regular, fontSize: 16, color: colors.textMuted },
  arabInput: { fontFamily: fonts.arab, fontSize: 24, marginBottom: 18 },
  multi: { height: 110, paddingTop: 14, textAlignVertical: 'top' },
});
