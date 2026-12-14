import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, fonts } from '../theme';

type FocusableProps = {
  onPress?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Gaya tambahan saat elemen disorot remote TV (D-pad) atau keyboard. */
  focusStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  /** Elemen yang langsung disorot saat layar dibuka (Android TV). */
  preferred?: boolean;
  children: React.ReactNode | ((focused: boolean) => React.ReactNode);
  accessibilityLabel?: string;
};

/** Pressable yang bisa dinavigasi dengan remote TV dan menampilkan sorotan fokus. */
export function Focusable({
  onPress,
  onFocus,
  onBlur,
  style,
  focusStyle,
  disabled,
  preferred,
  children,
  accessibilityLabel,
}: FocusableProps) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hasTVPreferredFocus={preferred}
      // Versi web: penanda elemen yang disorot pertama saat tombol panah ditekan.
      nativeID={preferred && Platform.OS === 'web' ? 'tv-preferred' : undefined}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onFocus={() => {
        setFocused(true);
        onFocus?.();
      }}
      onBlur={() => {
        setFocused(false);
        onBlur?.();
      }}
      style={({ pressed }) => [
        style,
        focused && (focusStyle ?? styles.defaultFocus),
        pressed && styles.pressed,
      ]}
    >
      {typeof children === 'function' ? children(focused) : children}
    </Pressable>
  );
}

type ButtonProps = {
  title: string;
  onPress?: () => void;
  color?: string;
  textColor?: string;
  outline?: boolean;
  disabled?: boolean;
  preferred?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

/** Tombol standar aplikasi (tinggi, sudut membulat, sorot fokus). */
export function Button({
  title,
  onPress,
  color = colors.greenButton,
  textColor = colors.white,
  outline,
  disabled,
  preferred,
  style,
  textStyle,
}: ButtonProps) {
  return (
    <Focusable
      onPress={onPress}
      disabled={disabled}
      preferred={preferred}
      style={[
        styles.button,
        outline
          ? { backgroundColor: colors.white, borderColor: color, borderWidth: 2 }
          : { backgroundColor: disabled ? '#cccccc' : color },
        style,
      ]}
      focusStyle={styles.buttonFocus}
    >
      <Text
        style={[styles.buttonText, { color: outline ? color : textColor }, textStyle]}
        numberOfLines={1}
      >
        {title}
      </Text>
    </Focusable>
  );
}

/** TextInput dengan sorotan fokus untuk remote TV. */
export function Input(props: TextInputProps & { focusColor?: string }) {
  const [focused, setFocused] = useState(false);
  const { style, focusColor = '#3b9ad9', onFocus, onBlur, ...rest } = props;
  return (
    <TextInput
      placeholderTextColor="#9aa3a8"
      {...rest}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[styles.input, style, focused && { borderColor: focusColor, backgroundColor: '#ffffff' }]}
    />
  );
}

const styles = StyleSheet.create({
  defaultFocus: {
    transform: [{ scale: 1.03 }],
    shadowColor: colors.focus,
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  pressed: { opacity: 0.85 },
  button: {
    height: 70,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  buttonFocus: {
    borderColor: colors.focus,
    transform: [{ scale: 1.03 }],
    shadowColor: colors.focus,
    shadowOpacity: 0.8,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  buttonText: { fontFamily: fonts.semibold, fontSize: 22, paddingTop: 4 },
  input: {
    height: 74,
    borderWidth: 2,
    borderColor: '#dfe3e6',
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    fontSize: 22,
    fontFamily: fonts.regular,
    color: colors.text,
  },
});
