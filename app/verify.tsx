import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, s } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useAuth } from '../lib/auth';

const LEN = 4;

/** Figma "Verify Screen" + Active / Complete / Error states. */
export default function Verify() {
  const { contact } = useLocalSearchParams<{ contact: string }>();
  const { completeSignIn } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const ref = useRef<any>(null);

  async function submit() {
    setBusy(true); setError(null);
    try {
      await completeSignIn(contact ?? '');
      router.replace('/home');
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="" />
      <View style={{ paddingHorizontal: 16, paddingTop: 8, flex: 1 }}>
        <Text style={{ fontFamily: fonts.bold, fontSize: 24, color: colors.heading }}>Verify Your Identity</Text>
        <Text style={[s.body, { marginTop: 8, lineHeight: 21 }]}>
          We've sent a 4-digit code to <Text style={{ color: colors.heading }}>{contact}</Text>. Enter it below to continue.
        </Text>

        <Pressable onPress={() => ref.current?.focus()} style={{ flexDirection: 'row', gap: 16, justifyContent: 'center', marginTop: 32 }}>
          {Array.from({ length: LEN }).map((_, i) => {
            const active = focused && i === Math.min(code.length, LEN - 1);
            const border = error ? colors.red : active ? colors.primary : code[i] ? colors.heading : colors.input;
            return (
              <View key={i} style={{ width: 60, height: 60, borderRadius: radius.md, borderWidth: 1, borderColor: border,
                backgroundColor: code[i] || active ? colors.white : colors.input, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 22, color: error ? colors.red : colors.heading }}>{code[i] ?? ''}</Text>
              </View>
            );
          })}
        </Pressable>
        <TextInput
          ref={ref} value={code} autoFocus maxLength={LEN} keyboardType="number-pad" textContentType="oneTimeCode"
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onChangeText={(t) => { setError(null); setCode(t.replace(/\D/g, '')); }}
          style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}
        />
        {error && <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.red, textAlign: 'center', marginTop: 16 }}>{error}</Text>}
        <Text style={[s.body, { textAlign: 'center', marginTop: 24 }]}>
          Didn't receive a code? <Text style={{ color: colors.primary, fontFamily: fonts.medium }} onPress={() => setCode('')}>Resend</Text>
        </Text>
        <View style={{ flex: 1 }} />
        <Button title="Continue" disabled={code.length < LEN} loading={busy} onPress={submit} style={{ marginBottom: 16 }} />
      </View>
    </SafeAreaView>
  );
}
