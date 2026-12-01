import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle,
} from 'react-native';
import { cardShadow, colors, fonts, radius } from '../constants/theme';
import { PressableScale } from './motion';

type ButtonProps = {
  title: string;
  onPress?: () => void;
  /** primary: main action · secondary: soft blue · outline: neutral border · danger: destructive ·
   *  ghost: text only · light: white button for blue/dark backgrounds · apple/google: sign-in brands */
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'light' | 'apple' | 'google';
  size?: 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  /** Optional icon after the label, e.g. an arrow. */
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const VARIANTS = {
  primary: { bg: colors.primary, fg: colors.white, border: undefined },
  secondary: { bg: '#EAF0FF', fg: '#1A47D6', border: undefined },
  outline: { bg: colors.white, fg: colors.heading, border: '#E3E6EE' },
  danger: { bg: '#FDECEA', fg: '#C0392B', border: undefined },
  ghost: { bg: 'transparent', fg: colors.primary, border: undefined },
  light: { bg: colors.white, fg: colors.primary, border: undefined },
  apple: { bg: colors.black, fg: colors.white, border: undefined },
  google: { bg: colors.google, fg: colors.black, border: undefined },
} as const;

/** Button system from the redesign: 52px (lg) / 44px (md), radius 14, readable disabled state, springy press. */
export function Button({ title, onPress, variant = 'primary', size = 'lg', disabled, loading, icon, trailing, style }: ButtonProps) {
  const v = VARIANTS[variant];
  const off = disabled && !loading;
  const bg = off ? '#ECEEF3' : v.bg;
  const fg = off ? '#6B7280' : v.fg;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        s.button,
        { backgroundColor: bg, height: size === 'md' ? 44 : 52, borderRadius: size === 'md' ? 12 : 14 },
        !off && v.border && { borderWidth: 1.5, borderColor: v.border },
        !off && variant === 'primary' && s.primaryShadow,
        style,
      ]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <>{icon}<Text style={[s.buttonText, { color: fg, fontSize: size === 'md' ? 15 : 16 }]}>{title}</Text>{trailing}</>
      )}
    </PressableScale>
  );
}

/** Arrow used as a `trailing` icon on forward buttons. */
export const ArrowRight = ({ color = colors.white }: { color?: string }) => <Ionicons name="arrow-forward" size={18} color={color} />;

export function Input({ icon, style, ...props }: TextInputProps & { icon?: ReactNode }) {
  return (
    <View style={[s.input, style as StyleProp<ViewStyle>]}>
      {icon}
      <TextInput placeholderTextColor={colors.placeholder} style={s.inputText} {...props} />
    </View>
  );
}

/** Figma "App Bar": back arrow + title, 44px tall. */
export function AppBar({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={s.appBar}>
      <Pressable accessibilityLabel="Go back" hitSlop={12} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <Image source={require('../assets/figma/ic-arrow-left.svg')} style={{ width: 24, height: 24 }} />
      </Pressable>
      <Text style={s.appBarTitle}>{title}</Text>
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) return <PressableScale scaleTo={0.98} onPress={onPress} style={[s.card, style]}>{children}</PressableScale>;
  return <View style={[s.card, style]}>{children}</View>;
}

export function H({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h, style]}>{children}</Text>;
}

export function Rating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Image source={require('../assets/figma/ic-star.svg')} style={{ width: 18, height: 18 }} />
      <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.heading }}>
        {rating} <Text style={{ color: colors.body }}>({reviews})</Text>
      </Text>
    </View>
  );
}

export function Empty({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 120, gap: 12, paddingHorizontal: 60 }}>
      <Ionicons name={icon} size={40} color={colors.disabled} />
      <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.body, textAlign: 'center', lineHeight: 21 }}>{text}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  button: { height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 10, alignSelf: 'stretch' },
  buttonText: { fontFamily: fonts.semibold, fontSize: 16 },
  primaryShadow: { shadowColor: colors.primary, shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  input: { height: 48, borderRadius: radius.md, backgroundColor: colors.input, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  inputText: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.heading, height: '100%', ...({ outlineStyle: 'none' } as object) },
  appBar: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  appBarTitle: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 24, color: colors.heading },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: 12, ...cardShadow },
  h: { fontFamily: fonts.semibold, fontSize: 18, color: colors.heading },
  screen: { flex: 1, backgroundColor: colors.white },
  body: { fontFamily: fonts.regular, fontSize: 14, color: colors.body },
});
