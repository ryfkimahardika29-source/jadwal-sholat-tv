import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View, type TextStyle } from 'react-native';

import { useStageSize } from './Stage';

const SEP = '     •     ';
const SPEED = 90; // piksel per detik

/**
 * Teks berjalan tanpa putus (running text) di footer.
 *
 * Beranda menggambar ulang setiap detik (jam). Animasi JS `Animated` bisa ikut
 * terhenti saat itu, sehingga teks berhenti dan baru jalan lagi setelah refresh.
 * Karena itu:
 *  - web: dijalankan oleh browser (Web Animations API), tidak terpengaruh
 *    gambar ulang React, dan lebih halus;
 *  - Android TV: `Animated` yang otomatis dijalankan ulang bila terhenti.
 */
export const Marquee = memo(function Marquee({ texts, textStyle }: { texts: string[]; textStyle: TextStyle }) {
  const unit = useMemo(() => {
    const list = texts.map((t) => t.trim()).filter(Boolean);
    return (list.length ? list : ["Assalamu'alaikum"]).join(SEP) + SEP;
  }, [texts]);

  const stage = useStageSize();
  const [unitWidth, setUnitWidth] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const trackRef = useRef<View>(null);

  useEffect(() => {
    if (!unitWidth) return;
    const duration = (unitWidth / SPEED) * 1000;

    if (Platform.OS === 'web') {
      const node = trackRef.current as unknown as HTMLElement | null;
      if (!node?.animate) return;
      const anim = node.animate(
        [{ transform: 'translateX(0px)' }, { transform: `translateX(${-unitWidth}px)` }],
        { duration, iterations: Infinity, easing: 'linear' },
      );
      return () => anim.cancel();
    }

    let alive = true;
    let anim: Animated.CompositeAnimation | null = null;
    const run = () => {
      x.setValue(0);
      anim = Animated.loop(
        Animated.timing(x, { toValue: -unitWidth, duration, easing: Easing.linear, useNativeDriver: true }),
      );
      // Loop hanya "selesai" bila dihentikan; bila bukan oleh kita, jalankan lagi.
      anim.start(() => {
        if (alive) setTimeout(run, 50);
      });
    };
    run();
    return () => {
      alive = false;
      anim?.stop();
    };
  }, [unitWidth, x]);

  const trackStyle = useMemo(
    () => (Platform.OS === 'web' ? styles.track : [styles.track, { transform: [{ translateX: x }] }]),
    [x],
  );

  // Ulangi teks secukupnya agar layar selalu terisi.
  const copies = unitWidth ? Math.ceil(stage.width / unitWidth) + 1 : 1;

  return (
    <View style={styles.clip}>
      <Animated.View ref={trackRef} style={trackStyle}>
        {Array.from({ length: copies }).map((_, i) => (
          <Text
            key={i}
            numberOfLines={1}
            style={textStyle}
            onLayout={i === 0 ? (e) => setUnitWidth(Math.round(e.nativeEvent.layout.width)) : undefined}
          >
            {unit}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  clip: { flex: 1, overflow: 'hidden', justifyContent: 'center' },
  track: { position: 'absolute', left: 0, width: 20000, flexDirection: 'row', alignItems: 'center' },
});
