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
  variant?: 'primary' | 'apple' | 'google' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Figma "Buttons" component: 48px tall, radius 10, Inter SemiBold 16. */
export function Button({ title, onPress, variant = 'primary', disabled, loading, icon, style }: ButtonProps) {
  const bg = disabled ? colors.disabled
    : variant === 'apple' ? colors.black : variant === 'google' ? colors.google : variant === 'outline' ? colors.white : colors.primary;
  const fg = variant === 'google' ? colors.black : variant === 'outline' ? colors.primary : colors.white;
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={[s.button, { backgroundColor: bg }, variant === 'outline' && { borderWidth: 1, borderColor: colors.primary }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : (<>{icon}<Text style={[s.buttonText, { color: fg }]}>{title}</Text></>)}
    </PressableScale>
  );
}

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
  input: { height: 48, borderRadius: radius.md, backgroundColor: colors.input, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  inputText: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.heading, height: '100%', ...({ outlineStyle: 'none' } as object) },
  appBar: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  appBarTitle: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 24, color: colors.heading },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: 12, ...cardShadow },
  h: { fontFamily: fonts.semibold, fontSize: 18, color: colors.heading },
  screen: { flex: 1, backgroundColor: colors.white },
  body: { fontFamily: fonts.regular, fontSize: 14, color: colors.body },
});
