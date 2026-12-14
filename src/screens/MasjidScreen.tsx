import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Input } from '../components/Focusable';
import { BackChip, Label } from '../components/ui';
import { useNav } from '../state/navigation';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

export function MasjidScreen() {
  const { settings, update } = useSettings();
  const nav = useNav();
  const [name, setName] = useState(settings.masjidName);
  const [address, setAddress] = useState(settings.masjidAddress);
  const valid = name.trim().length > 0;

  const save = () => {
    update({ masjidName: name.trim(), masjidAddress: address.trim() });
    nav.pop();
  };

  return (
    <View style={styles.root}>
      <BackChip />
      <Text style={styles.title}>Edit Informasi Masjid</Text>
      <Text style={styles.subtitle}>Perbarui informasi masjid Anda</Text>

      <View style={styles.card}>
        <Label>Nama Masjid</Label>
        <Input
          value={name}
          onChangeText={setName}
          placeholder="Masukkan nama masjid"
          style={styles.field}
          maxLength={60}
        />
        <Label>Alamat</Label>
        <Input
          value={address}
          onChangeText={setAddress}
          placeholder="Masukkan alamat lengkap masjid"
          multiline
          style={[styles.field, styles.multi]}
          maxLength={120}
        />
        <Button title="Simpan Perubahan" onPress={save} disabled={!valid} style={styles.save} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg, alignItems: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 32, color: colors.text, marginTop: 62 },
  subtitle: { fontFamily: fonts.regular, fontSize: 21, color: colors.textMuted, marginTop: 14 },
  card: {
    width: 1174,
    marginTop: 40,
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 42,
    paddingTop: 50,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  field: { marginBottom: 30 },
  multi: { height: 104, paddingTop: 18, textAlignVertical: 'top' },
  save: { marginTop: 14 },
});
