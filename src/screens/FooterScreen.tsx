import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Focusable, Input } from '../components/Focusable';
import { BackChip } from '../components/ui';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

const GREEN = '#22c55e';
const GREEN_DARK = '#166534';

export function FooterScreen() {
  const { settings, update } = useSettings();
  const texts = settings.footerTexts;
  const [draft, setDraft] = useState('');
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [confirmIndex, setConfirmIndex] = useState<number | null>(null);

  const submit = () => {
    const t = draft.trim();
    if (!t) return;
    if (editIndex !== null) {
      update({ footerTexts: texts.map((x, i) => (i === editIndex ? t : x)) });
      setEditIndex(null);
    } else {
      update({ footerTexts: [...texts, t] });
    }
    setDraft('');
  };

  const remove = (i: number) => {
    if (confirmIndex !== i) {
      setConfirmIndex(i);
      return;
    }
    update({ footerTexts: texts.filter((_, k) => k !== i) });
    setConfirmIndex(null);
    if (editIndex === i) {
      setEditIndex(null);
      setDraft('');
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <BackChip style={{ top: 18, left: 18 }} />
        <Text style={styles.heroTitle}>Kelola Teks Footer Berjalan</Text>
        <Text style={styles.heroSub}>Tambah, edit, atau hapus teks yang akan ditampilkan di footer</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{editIndex !== null ? 'Edit Teks' : 'Tambah Teks Baru'}</Text>
        <Input
          value={draft}
          onChangeText={setDraft}
          placeholder="Masukkan teks footer yang akan berjalan..."
          multiline
          focusColor={GREEN}
          style={styles.input}
        />
        <View style={{ flexDirection: 'row', gap: 14 }}>
          {editIndex !== null && (
            <Button
              title="Batal"
              color={colors.greySoftButton}
              onPress={() => {
                setEditIndex(null);
                setDraft('');
              }}
              style={{ flex: 1 }}
            />
          )}
          <Button
            title={editIndex !== null ? 'Simpan Perubahan' : 'Tambah Teks'}
            color={GREEN}
            onPress={submit}
            disabled={!draft.trim()}
            style={{ flex: 2 }}
          />
        </View>
      </View>

      <Text style={styles.listTitle}>Daftar Teks Footer ({texts.length})</Text>
      {texts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Belum ada teks footer</Text>
          <Text style={styles.emptyHint}>Footer akan menampilkan "Assalamu'alaikum"</Text>
        </View>
      ) : (
        texts.map((t, i) => (
          <View key={`${i}-${t}`} style={styles.item}>
            <Text style={styles.itemNo}>{i + 1}</Text>
            <Text style={styles.itemText}>{t}</Text>
            <Focusable
              onPress={() => {
                setEditIndex(i);
                setDraft(t);
              }}
              style={[styles.smallBtn, { backgroundColor: '#4caf50' }]}
              focusStyle={styles.smallFocus}
            >
              <Text style={styles.smallText}>Edit</Text>
            </Focusable>
            <Focusable
              onPress={() => remove(i)}
              onBlur={() => confirmIndex === i && setConfirmIndex(null)}
              style={[styles.smallBtn, { backgroundColor: confirmIndex === i ? '#b71c1c' : colors.red }]}
              focusStyle={styles.smallFocus}
            >
              <Text style={styles.smallText}>{confirmIndex === i ? 'Yakin?' : 'Hapus'}</Text>
            </Focusable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f5fdf8' },
  content: { padding: 28, paddingBottom: 60 },
  hero: {
    borderWidth: 2,
    borderColor: '#4ade80',
    backgroundColor: '#e8f5e9',
    borderRadius: 18,
    paddingVertical: 28,
    alignItems: 'center',
  },
  heroTitle: { fontFamily: fonts.bold, fontSize: 33, color: GREEN_DARK },
  heroSub: { fontFamily: fonts.semibold, fontSize: 19, color: GREEN, marginTop: 12 },
  card: {
    marginTop: 40,
    borderWidth: 2,
    borderColor: '#bbf7d0',
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 26,
    shadowColor: GREEN,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardTitle: { fontFamily: fonts.bold, fontSize: 24, color: GREEN_DARK, marginBottom: 18 },
  input: {
    height: 106,
    paddingTop: 16,
    textAlignVertical: 'top',
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    marginBottom: 26,
  },
  listTitle: { fontFamily: fonts.bold, fontSize: 25, color: GREEN_DARK, marginTop: 36, marginBottom: 20 },
  empty: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#86efac',
    borderRadius: 18,
    backgroundColor: '#f0fdf4',
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: { fontFamily: fonts.semibold, fontSize: 22, color: GREEN_DARK },
  emptyHint: { fontFamily: fonts.regular, fontSize: 17, color: '#4b7a5a', marginTop: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#dcfce7',
    padding: 16,
    marginBottom: 12,
  },
  itemNo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#dcfce7',
    textAlign: 'center',
    lineHeight: 36,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: GREEN_DARK,
  },
  itemText: { flex: 1, fontFamily: fonts.regular, fontSize: 20, color: '#1f2937' },
  smallBtn: {
    width: 110,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  smallFocus: { borderColor: colors.focus, transform: [{ scale: 1.06 }] },
  smallText: { fontFamily: fonts.semibold, fontSize: 18, color: colors.white, paddingTop: 3 },
});
