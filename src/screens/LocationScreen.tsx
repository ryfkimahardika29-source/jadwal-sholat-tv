import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Focusable, Input } from '../components/Focusable';
import { BackChip, Label } from '../components/ui';
import { searchLocal, searchOnline } from '../lib/locations';
import { computeSchedule, type Location } from '../lib/prayer';
import { formatHM, labelZona, localParts } from '../lib/time';
import { useNav } from '../state/navigation';
import { useSettings } from '../state/settings';
import { colors, fonts } from '../theme';

const GREEN_TITLE = '#2a5a24';
const sameLoc = (a: Location, b: Location) => a.lat === b.lat && a.lng === b.lng && a.name === b.name;

export function LocationScreen() {
  const { settings, update } = useSettings();
  const nav = useNav();
  const [query, setQuery] = useState('');
  const [online, setOnline] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Location | null>(null);

  // Pencarian online (min. 2 karakter), ditunda 500 ms setelah mengetik.
  useEffect(() => {
    const q = query.trim();
    setError('');
    if (q.length < 2) {
      setOnline([]);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      searchOnline(q, ctrl.signal)
        .then(setOnline)
        .catch((e: Error) => {
          if (e.name !== 'AbortError') setError('Pencarian online gagal (tidak ada internet?). Daftar kota bawaan tetap bisa dipakai.');
        })
        .finally(() => setLoading(false));
    }, 500);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  const results = useMemo(() => {
    const local = searchLocal(query);
    const extra = online.filter((o) => !local.some((l) => Math.abs(l.lat - o.lat) < 0.05 && Math.abs(l.lng - o.lng) < 0.05));
    return [...local, ...extra].slice(0, 40);
  }, [query, online]);

  // Pratinjau jadwal hari ini untuk lokasi yang dipilih.
  const preview = useMemo(() => {
    if (!selected) return null;
    const p = localParts(new Date(), selected.tz);
    const s = computeSchedule(selected, p.year, p.month, p.day);
    return (['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const)
      .map((k) => `${k[0].toUpperCase()}${k.slice(1)} ${formatHM(s.times[k], selected.tz)}`)
      .join('  •  ');
  }, [selected]);

  const save = () => {
    if (!selected) return;
    update({ location: selected });
    nav.pop();
  };

  const cur = settings.location;

  return (
    <View style={styles.root}>
      <BackChip />
      <Text style={styles.title}>Pengaturan Lokasi</Text>
      <Text style={styles.subtitle}>Pilih lokasi untuk perangkat Anda</Text>

      <View style={styles.card}>
        <Label>Cari Lokasi</Label>
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder="Ketik nama kota/kabupaten (min. 2 karakter untuk pencarian online)..."
          style={styles.search}
          focusColor="#4caf50"
        />
        <Text style={styles.current}>
          Lokasi saat ini: <Text style={styles.currentStrong}>{cur.name}</Text>
          {cur.region ? `, ${cur.region}` : ''} ({labelZona(cur.tz)})
        </Text>

        <ScrollView style={styles.results} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
          {results.map((loc) => {
            const isSel = !!selected && sameLoc(selected, loc);
            return (
              <Focusable
                key={`${loc.name}-${loc.lat}-${loc.lng}`}
                onPress={() => setSelected(loc)}
                style={[styles.item, isSel && styles.itemSelected]}
                focusStyle={styles.itemFocus}
              >
                <Text style={[styles.itemName, isSel && { color: colors.white }]}>
                  {isSel ? '✓ ' : ''}
                  {loc.name}
                </Text>
                <Text style={[styles.itemRegion, isSel && { color: '#e8f5e9' }]} numberOfLines={1}>
                  {loc.region}
                </Text>
                <Text style={[styles.itemTz, isSel && { color: colors.white }]}>{labelZona(loc.tz)}</Text>
              </Focusable>
            );
          })}
          {loading && <ActivityIndicator color={colors.green} style={{ marginTop: 6 }} />}
          {!!error && <Text style={styles.error}>{error}</Text>}
          {!loading && results.length === 0 && <Text style={styles.noResult}>Lokasi tidak ditemukan.</Text>}
        </ScrollView>

        {preview && <Text style={styles.preview}>Jadwal hari ini: {preview}</Text>}
        <Button
          title="SIMPAN PENGATURAN"
          onPress={save}
          disabled={!selected}
          color="#4caf50"
          textStyle={{ fontFamily: fonts.bold, letterSpacing: 2 }}
          style={{ marginTop: 14 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBgAlt, alignItems: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 40, color: GREEN_TITLE, marginTop: 30 },
  subtitle: { fontFamily: fonts.regular, fontSize: 22, color: '#666', marginTop: 10 },
  card: {
    width: 1226,
    flex: 1,
    marginTop: 22,
    marginBottom: 20,
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 40,
    paddingTop: 26,
    paddingBottom: 22,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  search: { backgroundColor: colors.white, height: 80, borderRadius: 14 },
  current: { fontFamily: fonts.regular, fontSize: 17, color: '#555', marginTop: 12, marginBottom: 10 },
  currentStrong: { fontFamily: fonts.bold, color: GREEN_TITLE },
  results: { flex: 1 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 18,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#f6f8f6',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  itemSelected: { backgroundColor: '#4caf50' },
  itemFocus: { borderColor: colors.focus },
  itemName: { fontFamily: fonts.semibold, fontSize: 20, color: '#263238', minWidth: 230 },
  itemRegion: { flex: 1, fontFamily: fonts.regular, fontSize: 17, color: '#607d8b' },
  itemTz: { fontFamily: fonts.bold, fontSize: 16, color: GREEN_TITLE },
  error: { fontFamily: fonts.regular, fontSize: 16, color: colors.red, marginTop: 6 },
  noResult: { fontFamily: fonts.regular, fontSize: 18, color: '#90a4ae', marginTop: 8 },
  preview: { fontFamily: fonts.semibold, fontSize: 17, color: GREEN_TITLE, marginTop: 12 },
});
