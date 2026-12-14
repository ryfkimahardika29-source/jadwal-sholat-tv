import React from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useLocalImageUri } from '../lib/localImages';
import type { BuiltinImage, SlideImage as SlideImageRef } from '../state/settings';

export const BUILTIN_IMAGES: Record<BuiltinImage, ImageSourcePropType> = {
  malam: require('../../assets/images/slide-malam.jpg'),
  senja: require('../../assets/images/slide-senja.jpg'),
  hijau: require('../../assets/images/slide-hijau.jpg'),
};

export const BUILTIN_LABEL: Record<BuiltinImage, string> = {
  malam: 'Malam',
  senja: 'Senja',
  hijau: 'Pola Hijau',
};

/**
 * Gambar bawaan (require) membawa ukuran aslinya (1280x720) sebagai ukuran default,
 * jadi lebar/tinggi 100% wajib diberikan agar gambar mengikuti ukuran wadahnya.
 */
export function SlideImage({ image, style }: { image: SlideImageRef; style?: StyleProp<ImageStyle> }) {
  const localUri = useLocalImageUri(image.kind === 'local' ? image.id : undefined);

  let source: ImageSourcePropType | null;
  if (image.kind === 'builtin') source = BUILTIN_IMAGES[image.key] ?? BUILTIN_IMAGES.malam;
  else if (image.kind === 'url') source = { uri: image.uri };
  else source = localUri ? { uri: localUri } : null;

  if (!source) {
    // Gambar dari perangkat sedang dimuat (atau sudah terhapus dari browser).
    return <View style={[styles.fill, styles.placeholder, style as StyleProp<ViewStyle>]} />;
  }
  return <Image source={source} style={[styles.fill, style]} resizeMode="cover" />;
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  placeholder: { backgroundColor: '#1d2b36' },
});
