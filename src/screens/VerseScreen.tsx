import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button, Input } from '../components/Focusable';
import { Label } from '../components/ui';
import { fetchVerse } from '../lib/quran';
import { useNav } from '../state/navigation';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

/** "Ganti Ayat Al-Qur'an" — ayat yang tampil di kolom kiri Beranda. */
export function VerseScreen() {
  const { settings, update } = useSettings();
  const nav = useNav();
  const [surah, setSurah] = useState('');
  const [ayah, setAyah] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const v = settings.homeVerse;

  const submit = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const verse = await fetchVerse(Number(surah), Number(ayah));
      update({ homeVerse: verse });
      setSuccess(`Ayat berhasil diganti: ${verse.surahName} ayat ${verse.ayah}`);
      setSurah('');
      setAyah('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Ganti Ayat Al-Qur'an</Text>
      <Text style={styles.subtitle}>Masukkan nomor surah dan ayat yang ingin ditampilkan</Text>

      <View style={styles.card}>
        <Label>Nomor Surah (1-114)</Label>
        <Input
          value={surah}
          onChangeText={setSurah}
          placeholder="Contoh: 2"
          keyboardType="number-pad"
          maxLength={3}
          style={styles.field}
        />
        <Label>Nomor Ayat</Label>
        <Input
          value={ayah}
          onChangeText={setAyah}
          placeholder="Contoh: 255"
          keyboardType="number-pad"
          maxLength={3}
          style={styles.field}
          onSubmitEditing={submit}
        />
        <View style={styles.row}>
          <Button title="Kembali" color={colors.greySoftButton} onPress={nav.pop} style={{ flex: 1 }} />
          <Button
            title={loading ? 'Memuat...' : 'Ganti Ayat'}
            onPress={submit}
            disabled={loading || !surah || !ayah}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      <View style={styles.current}>
        {loading && <ActivityIndicator color={colors.green} />}
        {!!error && <Text style={styles.error}>{error}</Text>}
        {!!success && <Text style={styles.success}>✓ {success}</Text>}
        <Text style={styles.currentLabel}>Ayat yang tampil di Beranda saat ini:</Text>
        <Text style={styles.currentArabic} numberOfLines={1}>{v.arabic}</Text>
        <Text style={styles.currentText} numberOfLines={2}>
          "{v.translation}" — QS. {v.surahName}: {v.ayah}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg, paddingHorizontal: 28, alignItems: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 32, color: colors.text, marginTop: 34 },
  subtitle: { fontFamily: fonts.regular, fontSize: 21, color: colors.textMuted, marginTop: 12 },
  card: {
    alignSelf: 'stretch',
    marginTop: 34,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 28,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  field: { marginBottom: 26 },
  row: { flexDirection: 'row', gap: 16, marginTop: 2 },
  current: { alignSelf: 'stretch', alignItems: 'center', marginTop: 18, gap: 4 },
  currentLabel: { fontFamily: fonts.semibold, fontSize: 16, color: colors.textMuted },
  currentArabic: { fontFamily: fonts.arab, fontSize: 22, color: colors.text, lineHeight: 40 },
  currentText: { fontFamily: fonts.regular, fontSize: 17, color: colors.textBody, textAlign: 'center' },
  error: { fontFamily: fonts.semibold, fontSize: 18, color: colors.red },
  success: { fontFamily: fonts.semibold, fontSize: 18, color: colors.green },
});
