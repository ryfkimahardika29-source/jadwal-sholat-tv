import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import {
  JosefinSans_400Regular,
  JosefinSans_600SemiBold,
  JosefinSans_700Bold,
} from '@expo-google-fonts/josefin-sans';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { Stage } from './src/components/Stage';
import { OVERLAY_ID, WebEnhancements } from './src/components/WebEnhancements';
import { rescheduleNotifications, setupNotifications } from './src/lib/notifications';
import { AdzanScreen } from './src/screens/AdzanScreen';
import { FooterScreen } from './src/screens/FooterScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { IqamahDelayScreen } from './src/screens/IqamahDelayScreen';
import { IqamahScreen } from './src/screens/IqamahScreen';
import { LocationScreen } from './src/screens/LocationScreen';
import { MasjidScreen } from './src/screens/MasjidScreen';
import { NotifScreen } from './src/screens/NotifScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SholatScreen } from './src/screens/SholatScreen';
import { SliderEditScreen } from './src/screens/SliderEditScreen';
import { SliderListScreen } from './src/screens/SliderListScreen';
import { VerseScreen } from './src/screens/VerseScreen';
import { NavigationProvider, useNav } from './src/state/navigation';
import { PhaseProvider, usePhase } from './src/state/phase';
import { SettingsProvider, useSettings } from './src/state/settings';
import { colors } from './src/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    JosefinSans_400Regular,
    JosefinSans_600SemiBold,
    JosefinSans_700Bold,
    Amiri_400Regular,
    Amiri_700Bold,
    ...Ionicons.font,
  });

  return (
    <SettingsProvider>
      <PhaseProvider>
        <Root fontsLoaded={fontsLoaded} />
      </PhaseProvider>
    </SettingsProvider>
  );
}

const isWeb = Platform.OS === 'web';

/** Layar TV masjid selalu menyala (tidak masuk screensaver / sleep). Versi web: lihat WebEnhancements. */
function NativeKeepAwake() {
  useKeepAwake('jadwal-sholat-tv', { suppressDeactivateWarnings: true });
  return null;
}

function Root({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { loaded } = useSettings();
  const { phase, dismiss } = usePhase();

  if (!fontsLoaded || !loaded) {
    return (
      <View style={styles.loading}>
        {!isWeb && <NativeKeepAwake />}
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  return (
    // Tombol Back pada remote lebih dulu menutup layar Adzan/Iqamah (bila tampil).
    <NavigationProvider onBack={dismiss}>
      <StatusBar hidden />
      {!isWeb && <NativeKeepAwake />}
      {isWeb && <WebEnhancements />}
      <NotificationScheduler />
      <StageArea phaseActive={phase.kind !== 'normal'} />
    </NavigationProvider>
  );
}

/**
 * Kanvas utama. Bila jendela lebih tegak dari 16:10, sisa ruang di atas/bawah
 * diberi warna latar layar yang sedang tampil (gelap saat Adzan/Iqamah/hitam).
 */
function StageArea({ phaseActive }: { phaseActive: boolean }) {
  const { route } = useNav();
  const background = phaseActive ? '#000' : route.name === 'home' ? colors.homeBg : colors.pageBg;
  return (
    <Stage background={background}>
      <CurrentScreen />
      <PhaseOverlay />
    </Stage>
  );
}

function CurrentScreen() {
  const { route } = useNav();
  switch (route.name) {
    case 'home':
      return <HomeScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'slider':
      return <SliderListScreen />;
    case 'sliderEdit':
      return <SliderEditScreen id={route.id} />;
    case 'verse':
      return <VerseScreen />;
    case 'masjid':
      return <MasjidScreen />;
    case 'footer':
      return <FooterScreen />;
    case 'iqamahDelay':
      return <IqamahDelayScreen />;
    case 'location':
      return <LocationScreen />;
    case 'notif':
      return <NotifScreen />;
  }
}

/** Layar Adzan / Iqamah / Sholat (layar hitam) tampil otomatis di atas layar apa pun. */
function PhaseOverlay() {
  const { phase } = usePhase();
  if (phase.kind === 'normal') return null;
  return (
    <View style={StyleSheet.absoluteFill} nativeID={OVERLAY_ID}>
      {phase.kind === 'adzan' && <AdzanScreen phase={phase} />}
      {phase.kind === 'iqamah' && <IqamahScreen phase={phase} />}
      {phase.kind === 'sholat' && <SholatScreen />}
    </View>
  );
}

/** Menjadwalkan ulang notifikasi sistem setiap hari & setiap pengaturan berubah. */
function NotificationScheduler() {
  const { settings } = useSettings();
  const { dateKey } = usePhase();
  const { location, masjidName, notificationsEnabled, reminderMinutes } = settings;

  useEffect(() => {
    if (!dateKey) return;
    let cancelled = false;
    (async () => {
      const granted = notificationsEnabled ? await setupNotifications() : false;
      if (cancelled) return;
      await rescheduleNotifications({
        location,
        masjidName,
        enabled: notificationsEnabled && granted,
        reminderMinutes,
      }).catch(() => {});
    })();
    return () => {
      cancelled = true;
    };
  }, [dateKey, location, masjidName, notificationsEnabled, reminderMinutes]);

  return null;
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.greenDark, alignItems: 'center', justifyContent: 'center' },
});
