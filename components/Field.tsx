import { Ionicons } from '@expo/vector-icons';
import { forwardRef, useState } from 'react';
import { Pressable, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, fonts, radius } from '../constants/theme';

type Props = TextInputProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  error?: string | null;
  password?: boolean;
};

/** Labelled input with leading icon, focus ring, error text and optional show/hide password toggle. */
export const Field = forwardRef<any, Props>(function Field({ label, icon, error, password, editable = true, ...props }, ref) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const border = error ? colors.red : focused ? colors.primary : 'transparent';
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.heading }}>{label}</Text>
      <View style={{ height: 52, borderRadius: radius.md, borderWidth: 1.5, borderColor: border, paddingHorizontal: 14,
        flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: focused ? colors.white : colors.input, opacity: editable ? 1 : 0.7 }}>
        <Ionicons name={icon} size={20} color={focused ? colors.primary : colors.body} />
        <TextInput
          ref={ref}
          {...props}
          editable={editable}
          secureTextEntry={password ? hidden : props.secureTextEntry}
          placeholderTextColor={colors.placeholder}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          style={[{ flex: 1, height: '100%', fontFamily: fonts.regular, fontSize: 15, color: colors.heading }, { outlineStyle: 'none' } as object]}
        />
        {password && (
          <Pressable onPress={() => setHidden(!hidden)} hitSlop={10} accessibilityLabel={hidden ? 'Show password' : 'Hide password'}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.body} />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.red }}>{error}</Text>}
    </View>
  );
});

/** 4-step password strength bar. */
export function StrengthMeter({ password }: { password: string }) {
  const score = [password.length >= 6, password.length >= 10, /[A-Z]/.test(password) && /[a-z]/.test(password), /\d|[^A-Za-z0-9]/.test(password)]
    .filter(Boolean).length;
  const label = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][score];
  const color = [colors.red, colors.red, colors.yellow, colors.primary, colors.success][score];
  if (!password) return null;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[0, 1, 2, 3].map((i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < score ? color : colors.input }} />)}
      </View>
      <Text style={{ fontFamily: fonts.medium, fontSize: 12, color }}>{label}</Text>
    </View>
  );
}
