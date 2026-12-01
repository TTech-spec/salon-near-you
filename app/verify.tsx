import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useShake } from '../components/motion';
import { AppBar, Button, s } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useAuth } from '../lib/auth';

/** Supabase sends 6-digit codes by default (Authentication > Providers > Email > OTP length). */
const LEN = 6;

/** Figma "Verify Screen" + Active / Complete / Error states. */
export default function Verify() {
  const { contact } = useLocalSearchParams<{ contact: string }>();
  const { verifyCode, sendCode } = useAuth();
  const [resent, setResent] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const ref = useRef<any>(null);
  const { style: shakeStyle, shake } = useShake();

  async function submit() {
    setBusy(true); setError(null);
    try {
      await verifyCode(contact ?? '', code);
      router.replace('/home');
    } catch (e: any) {
      setError(/expired|invalid/i.test(e.message ?? '') ? 'That code is incorrect or has expired. Try again or resend.' : e.message ?? 'Something went wrong. Please try again.');
      shake();
    } finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="" />
      <View style={{ paddingHorizontal: 16, paddingTop: 8, flex: 1 }}>
        <Text style={{ fontFamily: fonts.bold, fontSize: 24, color: colors.heading }}>Verify Your Identity</Text>
        <Text style={[s.body, { marginTop: 8, lineHeight: 21 }]}>
          We've sent a {LEN}-digit code to <Text style={{ color: colors.heading }}>{contact}</Text>. Enter it below to continue.
        </Text>

        <Animated.View style={shakeStyle}>
        <Pressable onPress={() => ref.current?.focus()} style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', marginTop: 32 }}>
          {Array.from({ length: LEN }).map((_, i) => {
            const active = focused && i === Math.min(code.length, LEN - 1);
            const border = error ? colors.red : active ? colors.primary : code[i] ? colors.heading : colors.input;
            return (
              <View key={i} style={{ width: 46, height: 56, borderRadius: radius.md, borderWidth: 1, borderColor: border,
                backgroundColor: code[i] || active ? colors.white : colors.input, alignItems: 'center', justifyContent: 'center' }}>
                {code[i] ? (
                  <Animated.Text key={code[i] + i} entering={ZoomIn.springify().damping(14)}
                    style={{ fontFamily: fonts.semibold, fontSize: 22, color: error ? colors.red : colors.heading }}>{code[i]}</Animated.Text>
                ) : null}
              </View>
            );
          })}
        </Pressable>
        </Animated.View>
        <TextInput
          ref={ref} value={code} autoFocus maxLength={LEN} keyboardType="number-pad" textContentType="oneTimeCode"
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onChangeText={(t) => { setError(null); setCode(t.replace(/\D/g, '')); }}
          style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}
        />
        {error && <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.red, textAlign: 'center', marginTop: 16 }}>{error}</Text>}
        <Text style={[s.body, { textAlign: 'center', marginTop: 24 }]}>
          {resent ? 'A new code is on its way.' : "Didn't receive a code? "}
          {!resent && <Text style={{ color: colors.primary, fontFamily: fonts.medium }}
            onPress={async () => { setCode(''); setError(null); try { await sendCode(contact ?? ''); setResent(true); } catch (e: any) { setError(e.message); } }}>Resend</Text>}
        </Text>
        <View style={{ flex: 1 }} />
        <Button title="Continue" disabled={code.length < LEN} loading={busy} onPress={submit} style={{ marginBottom: 16 }} />
      </View>
    </SafeAreaView>
  );
}
