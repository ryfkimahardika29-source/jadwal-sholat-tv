import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useNav } from '../state/navigation';
import { colors, fonts } from '../theme';
import { Focusable } from './Focusable';

/** Tombol kecil "‹ Kembali" (untuk mouse/sentuh; di TV cukup tekan tombol Back di remote). */
export function BackChip({
  style,
  light,
  side = 'left',
}: {
  style?: StyleProp<ViewStyle>;
  light?: boolean;
  side?: 'left' | 'right';
}) {
  const nav = useNav();
  return (
    <Focusable
      onPress={nav.pop}
      style={[styles.back, side === 'left' ? { left: 24 } : { right: 26 }, light && styles.backLight, style]}
      focusStyle={styles.backFocus}
      accessibilityLabel="Kembali"
    >
      <Text style={[styles.backText, light && { color: colors.white }]}>‹ Kembali</Text>
    </Focusable>
  );
}

/** Pilihan berbentuk "chip" (mis. 5 / 10 / 15 menit). */
export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Focusable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      focusStyle={styles.chipFocus}
    >
      <Text style={[styles.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Focusable>
  );
}

/** Baris pengaturan dengan sakelar ON/OFF. */
export function ToggleRow({
  title,
  desc,
  value,
  onChange,
  preferred,
}: {
  title: string;
  desc?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  preferred?: boolean;
}) {
  return (
    <Focusable
      preferred={preferred}
      onPress={() => onChange(!value)}
      style={styles.toggleRow}
      focusStyle={styles.toggleRowFocus}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.toggleTitle}>{title}</Text>
        {!!desc && <Text style={styles.toggleDesc}>{desc}</Text>}
      </View>
      <View style={[styles.switch, value && styles.switchOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
      <Text style={[styles.switchLabel, value && { color: colors.green }]}>{value ? 'ON' : 'OFF'}</Text>
    </Focusable>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

const styles = StyleSheet.create({
  back: {
    position: 'absolute',
    top: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderWidth: 2,
    borderColor: 'transparent',
    zIndex: 10,
  },
  backLight: { backgroundColor: 'rgba(255,255,255,0.18)' },
  backFocus: { borderColor: colors.focus, transform: [{ scale: 1.05 }] },
  backText: { fontFamily: fonts.semibold, fontSize: 18, color: colors.text, paddingTop: 2 },

  chip: {
    paddingHorizontal: 22,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.green,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.green },
  chipFocus: {
    borderColor: colors.focus,
    transform: [{ scale: 1.08 }],
    shadowColor: colors.focus,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  chipText: { fontFamily: fonts.semibold, fontSize: 20, color: colors.green, paddingTop: 3 },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderWidth: 3,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  toggleRowFocus: { borderColor: colors.focus, backgroundColor: '#f3fbfc' },
  toggleTitle: { fontFamily: fonts.semibold, fontSize: 22, color: '#333' },
  toggleDesc: { fontFamily: fonts.regular, fontSize: 17, color: '#666', marginTop: 6 },
  switch: {
    width: 64,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#cfd8dc',
    padding: 3,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: '#66bb6a' },
  knob: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.white },
  knobOn: { alignSelf: 'flex-end' },
  switchLabel: { width: 52, textAlign: 'right', fontFamily: fonts.bold, fontSize: 18, color: '#90a4ae' },

  label: { fontFamily: fonts.semibold, fontSize: 21, color: colors.text, marginBottom: 12 },
});
