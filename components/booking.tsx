import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { cardShadow, colors, fonts } from '../constants/theme';
import { PressableScale } from './motion';

/** Back button + title + progress bar used across the booking flow. */
export function StepHeader({ title, step, total = 3, label }: { title: string; step: number; total?: number; label: string }) {
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} accessibilityLabel="Back" hitSlop={10}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...cardShadow }}>
          <Ionicons name="chevron-back" size={20} color={colors.heading} />
        </Pressable>
        <Text style={{ fontFamily: fonts.bold, fontSize: 18, color: colors.heading }}>{title}</Text>
      </View>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {Array.from({ length: total }).map((_, i) => (
            <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step ? colors.primary : '#DCE5FF' }} />
          ))}
        </View>
        <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: '#5B6170' }}>Step {step} of {total} · {label}</Text>
      </View>
    </View>
  );
}

/** Dark sticky bar: summary on the left, the next action on the right. */
export function BookingBar({ caption, amount, action, onPress, disabled }: {
  caption: string; amount: string; action: string; onPress: () => void; disabled?: boolean;
}) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)}
      style={{ position: 'absolute', left: 16, right: 16, bottom: 28, backgroundColor: colors.heading, borderRadius: 18,
        padding: 10, paddingLeft: 20, flexDirection: 'row', alignItems: 'center', gap: 12,
        shadowColor: '#0B0C15', shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 10 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={1} style={{ fontFamily: fonts.regular, fontSize: 12, color: '#A9AEBB' }}>{caption}</Text>
        <Text style={{ fontFamily: fonts.bold, fontSize: 19, color: colors.white }}>{amount}</Text>
      </View>
      <PressableScale onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }}
        style={{ height: 48, paddingHorizontal: 20, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8,
          backgroundColor: disabled ? '#3A3D4A' : colors.primary }}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: disabled ? '#A9AEBB' : colors.white }}>{action}</Text>
        <Ionicons name="arrow-forward" size={16} color={disabled ? '#A9AEBB' : colors.white} />
      </PressableScale>
    </Animated.View>
  );
}

export const money = (n: number) => '$' + n.toFixed(2);
