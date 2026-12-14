import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useNow } from '../hooks/useNow';
import { localParts, pad2 } from '../lib/time';
import { useSettings } from '../state/settings';
import { fonts } from '../theme';

/**
 * Layar hitam selama sholat berjamaah (setelah iqamah):
 * hanya jam:menit:detik berwarna putih di tengah layar, agar tidak mengganggu jamaah.
 */
export function SholatScreen() {
  const now = useNow();
  const { settings } = useSettings();
  const p = localParts(now, settings.location.tz);
  const text = `${pad2(p.hours)}:${pad2(p.minutes)}:${pad2(p.seconds)}`;

  return (
    <View style={styles.root}>
      <View style={styles.row} accessibilityLabel={text}>
        {text.split('').map((ch, i) => (
          // Lebar tiap karakter dibuat tetap agar angka tidak bergeser saat detik berganti.
          <View key={i} style={ch === ':' ? styles.colonCell : styles.digitCell}>
            <Text style={styles.text}>{ch}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  digitCell: { width: 118, alignItems: 'center' },
  colonCell: { width: 62, alignItems: 'center', paddingBottom: 18 },
  text: { fontFamily: fonts.bold, fontSize: 190, color: '#ffffff', paddingTop: 30 },
});
