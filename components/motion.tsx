import { ReactNode, useEffect, useRef } from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  FadeInDown, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const spring = { damping: 15, stiffness: 300, mass: 0.6 };

/** Pressable that springs down slightly while pressed. Used for buttons, cards and chips. */
export function PressableScale({ children, style, scaleTo = 0.97, ...props }:
  Omit<PressableProps, 'style'> & { children: ReactNode; style?: StyleProp<ViewStyle>; scaleTo?: number }) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...props}
      onPressIn={(e) => { scale.value = withSpring(scaleTo, spring); props.onPressIn?.(e); }}
      onPressOut={(e) => { scale.value = withSpring(1, spring); props.onPressOut?.(e); }}
      style={[style, anim]}>
      {children}
    </AnimatedPressable>
  );
}

/** Staggered fade-up for list items. Respects the OS "reduce motion" setting. */
export const enterItem = (index: number) =>
  FadeInDown.delay(Math.min(index, 8) * 60).springify().damping(18).reduceMotion(ReduceMotion.System);

/** Horizontal shake, e.g. for a wrong verification code. Call `shake()` to trigger. */
export function useShake() {
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const shake = () => {
    x.value = withSequence(
      withTiming(-10, { duration: 50 }), withTiming(10, { duration: 50 }),
      withTiming(-6, { duration: 50 }), withTiming(6, { duration: 50 }), withTiming(0, { duration: 50 }),
    );
  };
  return { style, shake };
}

/** Pops its child (scale 1 → 1.3 → 1) whenever `trigger` changes. Used for the favourite heart. */
export function Pop({ trigger, children }: { trigger: unknown; children: ReactNode }) {
  const s = useSharedValue(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; } // don't pop on first render
    s.value = withSequence(withSpring(1.3, spring), withSpring(1, spring));
  }, [trigger]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
