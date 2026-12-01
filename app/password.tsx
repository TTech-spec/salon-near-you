import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Field, StrengthMeter } from '../components/Field';
import { useShake } from '../components/motion';
import { Button } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { authErrorMessage, useAuth } from '../lib/auth';

type Mode = 'signin' | 'signup';

/** Sign in / Create account. Styled to match the Sign-in screen: photo header, white sheet, segmented tabs. */
export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email: string; mode?: Mode }>();
  const { signIn, signUp, resetPassword } = useAuth();

  const [mode, setMode] = useState<Mode>(params.mode ?? 'signin');
  const [email, setEmail] = useState(params.email ?? '');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const { style: shakeStyle, shake } = useShake();
  const pwRef = useRef<any>(null);

  const isSignUp = mode === 'signup';
  const emailOk = /\S+@\S+\.\S+/.test(email.trim());
  const mismatch = isSignUp && confirm.length > 0 && password !== confirm;
  const valid = emailOk && password.length >= 6 && (!isSignUp || (password === confirm && name.trim().length > 1));

  // Segmented control indicator
  const [tabW, setTabW] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => { x.value = withSpring(isSignUp ? tabW : 0, { damping: 18, stiffness: 220 }); }, [isSignUp, tabW]);
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  function switchMode(m: Mode) { setMode(m); setError(null); setInfo(null); setConfirm(''); }

  async function submit() {
    setBusy(true); setError(null); setInfo(null);
    try {
      if (isSignUp) await signUp(email, password, name);
      else await signIn(email, password);
      router.replace('/home');
    } catch (e) { setError(authErrorMessage(e)); shake(); }
    finally { setBusy(false); }
  }

  async function forgot() {
    if (!emailOk) { setError('Enter your email address first.'); return; }
    setError(null);
    try { await resetPassword(email); setInfo(`Password reset link sent to ${email.trim()}. Check your inbox.`); }
    catch (e) { setError(authErrorMessage(e)); }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar style="light" />
      {/* Photo header */}
      <View style={{ height: 250 }}>
        <Image source={require('../assets/figma/signin-bg.png')} contentFit="cover" contentPosition="top" style={{ position: 'absolute', inset: 0 } as any} />
        <LinearGradient colors={['rgba(11,12,21,0.15)', 'rgba(11,12,21,0.85)']} style={{ position: 'absolute', inset: 0 } as any} />
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, flex: 1 }}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))} hitSlop={10} accessibilityLabel="Go back"
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={22} color={colors.white} />
          </Pressable>
          <View style={{ flex: 1 }} />
          <Animated.View key={mode} entering={FadeInDown.duration(350)} style={{ paddingBottom: 40 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Ionicons name="cut" size={16} color={colors.white} />
              <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>SalonMate</Text>
            </View>
            <Text style={{ fontFamily: fonts.bold, fontSize: 28, color: colors.white }}>{isSignUp ? 'Create your account' : 'Welcome back'}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>
              {isSignUp ? 'Book appointments in seconds and keep your favourites.' : 'Sign in to manage your bookings.'}
            </Text>
          </Animated.View>
        </View>
      </View>

      {/* White sheet */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, marginTop: -24 }}>
        <View style={{ flex: 1, backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 18 }}>
            {/* Segmented tabs */}
            <View onLayout={(e) => setTabW((e.nativeEvent.layout.width - 8) / 2)}
              style={{ flexDirection: 'row', backgroundColor: colors.input, borderRadius: 12, padding: 4 }}>
              <Animated.View style={[{ position: 'absolute', top: 4, left: 4, bottom: 4, width: tabW, borderRadius: 9, backgroundColor: colors.white,
                shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }, indicator]} />
              {(['signin', 'signup'] as Mode[]).map((m) => (
                <Pressable key={m} onPress={() => switchMode(m)} style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }}
                  accessibilityRole="tab" accessibilityState={{ selected: mode === m }}>
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: mode === m ? colors.heading : colors.body }}>
                    {m === 'signin' ? 'Sign In' : 'Create Account'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Animated.View style={[{ gap: 16 }, shakeStyle]} layout={LinearTransition.springify().damping(18)}>
              {isSignUp && (
                <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(150)}>
                  <Field label="Full name" icon="person-outline" placeholder="e.g. Ada Okafor" value={name} onChangeText={setName}
                    autoCapitalize="words" textContentType="name" autoComplete="name" returnKeyType="next" />
                </Animated.View>
              )}
              <Field label="Email address" icon="mail-outline" placeholder="you@example.com" value={email} onChangeText={(t) => { setEmail(t); setError(null); }}
                autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress"
                error={email && !emailOk ? 'Enter a valid email address.' : null} returnKeyType="next" onSubmitEditing={() => pwRef.current?.focus()} />
              <Field ref={pwRef} label="Password" icon="lock-closed-outline" password placeholder={isSignUp ? 'At least 6 characters' : 'Your password'}
                value={password} onChangeText={(t) => { setPassword(t); setError(null); }}
                textContentType={isSignUp ? 'newPassword' : 'password'} autoComplete={isSignUp ? 'new-password' : 'current-password'}
                returnKeyType={isSignUp ? 'next' : 'go'} onSubmitEditing={() => !isSignUp && valid && submit()} />
              {isSignUp && <StrengthMeter password={password} />}
              {isSignUp && (
                <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(150)}>
                  <Field label="Confirm password" icon="shield-checkmark-outline" password placeholder="Re-enter password" value={confirm}
                    onChangeText={setConfirm} textContentType="newPassword" error={mismatch ? "Passwords don't match." : null}
                    returnKeyType="go" onSubmitEditing={() => valid && submit()} />
                </Animated.View>
              )}
            </Animated.View>

            {!isSignUp && (
              <Pressable onPress={forgot} style={{ alignSelf: 'flex-end', marginTop: -6 }} hitSlop={8}>
                <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.primary }}>Forgot password?</Text>
              </Pressable>
            )}

            {(error || info) && (
              <Animated.View entering={FadeIn} style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md,
                backgroundColor: error ? 'rgba(231,76,60,0.08)' : 'rgba(46,204,113,0.1)' }}>
                <Ionicons name={error ? 'alert-circle' : 'checkmark-circle'} size={20} color={error ? colors.red : colors.success} />
                <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: error ? colors.red : '#1E8E50' }}>{error ?? info}</Text>
              </Animated.View>
            )}

            <Button title={isSignUp ? 'Create Account' : 'Sign In'} disabled={!valid} loading={busy} onPress={submit} style={{ marginTop: 4 }} />

            {isSignUp && (
              <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.body, textAlign: 'center' }}>
                By creating an account you agree to our <Text style={{ color: colors.heading, fontFamily: fonts.medium }}>Terms of Service</Text> and{' '}
                <Text style={{ color: colors.heading, fontFamily: fonts.medium }}>Privacy Policy</Text>.
              </Text>
            )}

            <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.body, textAlign: 'center' }}>
              {isSignUp ? 'Already have an account? ' : 'New to SalonMate? '}
              <Text onPress={() => switchMode(isSignUp ? 'signin' : 'signup')} style={{ color: colors.primary, fontFamily: fonts.semibold }}>
                {isSignUp ? 'Sign in' : 'Create an account'}
              </Text>
            </Text>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
