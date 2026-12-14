import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Input } from '../components/Focusable';
import { BackChip } from '../components/ui';
import { formatDurasi, pad2 } from '../lib/time';
import { useNav } from '../state/navigation';
import { DEFAULT_SETTINGS, useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Number.isFinite(v) ? v : 0));

export function IqamahDelayScreen() {
  const { settings, update } = useSettings();
  const nav = useNav();
  const total = settings.iqamahDelaySec;
  const [h, setH] = useState(pad2(Math.floor(total / 3600)));
  const [m, setM] = useState(pad2(Math.floor((total % 3600) / 60)));
  const [s, setS] = useState(pad2(total % 60));

  const seconds = clamp(parseInt(h, 10), 23) * 3600 + clamp(parseInt(m, 10), 59) * 60 + clamp(parseInt(s, 10), 59);

  const reset = () => {
    const d = DEFAULT_SETTINGS.iqamahDelaySec;
    setH(pad2(Math.floor(d / 3600)));
    setM(pad2(Math.floor((d % 3600) / 60)));
    setS(pad2(d % 60));
  };

  const save = () => {
    update({ iqamahDelaySec: seconds });
    nav.pop();
  };

  const box = (label: string, value: string, set: (v: string) => void, max: number) => (
    <View style={styles.boxCol}>
      <Text style={styles.boxLabel}>{label}</Text>
      <Input
        value={value}
        onChangeText={(t) => set(t.replace(/[^0-9]/g, '').slice(0, 2))}
        onBlur={() => set(pad2(clamp(parseInt(value, 10), max)))}
        keyboardType="number-pad"
        maxLength={2}
        selectTextOnFocus
        focusColor={colors.focus}
        style={styles.box}
      />
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <BackChip light />
        <Text style={styles.headerTitle}>Pengaturan Waktu Jeda Iqamah</Text>
        <Text style={styles.headerSub}>Atur waktu jeda sebelum iqamah dikumandangkan</Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Waktu Jeda</Text>
        <View style={styles.boxes}>
          {box('Jam', h, setH, 23)}
          <Text style={styles.colon}>:</Text>
          {box('Menit', m, setM, 59)}
          <Text style={styles.colon}>:</Text>
          {box('Detik', s, setS, 59)}
        </View>
      </View>

      <Text style={styles.previewLabel}>Preview Waktu Jeda:</Text>
      <Text style={styles.preview}>{formatDurasi(seconds * 1000)}</Text>
      <Text style={styles.tip}>💡 Waktu jeda yang disarankan: 2-5 menit</Text>

      <View style={styles.buttons}>
        <Button title="Reset" outline color={colors.green} onPress={reset} style={{ flex: 1 }} />
        <Button title="Simpan Pengaturan" color="#4caf50" onPress={save} style={{ flex: 2 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  header: {
    height: 142,
    backgroundColor: colors.green,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  headerTitle: { fontFamily: fonts.bold, fontSize: 30, color: colors.white },
  headerSub: { fontFamily: fonts.regular, fontSize: 20, color: '#e0f2e0', marginTop: 10 },
  panel: {
    marginHorizontal: 14,
    marginTop: 10,
    height: 286,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#d7e8cf',
    backgroundColor: '#f1f8e9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelTitle: { fontFamily: fonts.bold, fontSize: 30, color: colors.green },
  boxes: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 14, gap: 18 },
  boxCol: { alignItems: 'center' },
  boxLabel: { fontFamily: fonts.semibold, fontSize: 19, color: colors.green, marginBottom: 8 },
  box: {
    width: 104,
    height: 104,
    borderRadius: 14,
    borderWidth: 4,
    borderColor: '#4caf50',
    backgroundColor: colors.white,
    textAlign: 'center',
    fontSize: 42,
    paddingHorizontal: 0,
    color: colors.green,
  },
  colon: { fontSize: 44, color: colors.green, marginBottom: 26, fontWeight: '700' },
  previewLabel: { fontFamily: fonts.semibold, fontSize: 21, color: colors.green, textAlign: 'center', marginTop: 24 },
  preview: { fontSize: 66, color: colors.green, textAlign: 'center', marginTop: 6, fontWeight: '500' },
  tip: { fontFamily: fonts.regular, fontSize: 18, color: colors.green, textAlign: 'center', marginTop: 4 },
  buttons: { flexDirection: 'row', gap: 26, paddingHorizontal: 14, position: 'absolute', left: 0, right: 0, bottom: 10 },
});
