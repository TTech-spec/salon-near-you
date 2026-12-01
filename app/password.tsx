import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShake } from '../components/motion';
import { AppBar, Button, Input, s } from '../components/ui';
import { colors, fonts } from '../constants/theme';
import { authErrorMessage, useAuth } from '../lib/auth';

/** Second sign-in step (replaces the code screen): sign in or create an account with a password. */
export default function PasswordScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const { style: shakeStyle, shake } = useShake();

  const isSignUp = mode === 'signup';
  const valid = password.length >= 6 && (!isSignUp || password === confirm);

  async function submit() {
    setBusy(true); setError(null); setInfo(null);
    try {
      if (isSignUp) await signUp(email ?? '', password);
      else await signIn(email ?? '', password);
      router.replace('/home');
    } catch (e) {
      setError(authErrorMessage(e));
      shake();
    } finally { setBusy(false); }
  }

  async function forgot() {
    setError(null);
    try { await resetPassword(email ?? ''); setInfo(`We've emailed a password reset link to ${email}.`); }
    catch (e) { setError(authErrorMessage(e)); }
  }

  const eye = (
    <Pressable onPress={() => setShow(!show)} hitSlop={10} accessibilityLabel={show ? 'Hide password' : 'Show password'}>
      <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.body} />
    </Pressable>
  );

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <AppBar title="" />
        <View style={{ paddingHorizontal: 16, paddingTop: 8, flex: 1 }}>
          <Text style={{ fontFamily: fonts.bold, fontSize: 24, color: colors.heading }}>
            {isSignUp ? 'Create Your Account' : 'Welcome Back'}
          </Text>
          <Text style={[s.body, { marginTop: 8, lineHeight: 21 }]}>
            {isSignUp ? 'Choose a password for ' : 'Enter your password for '}
            <Text style={{ color: colors.heading }}>{email}</Text>
          </Text>

          <Animated.View style={[{ gap: 16, marginTop: 32 }, shakeStyle]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Input style={{ flex: 1, paddingRight: 48 }} placeholder="Password" secureTextEntry={!show} value={password} autoFocus
                onChangeText={(t) => { setPassword(t); setError(null); }} textContentType={isSignUp ? 'newPassword' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'} />
              <View style={{ position: 'absolute', right: 16 }}>{eye}</View>
            </View>
            {isSignUp && (
              <Animated.View entering={FadeIn}>
                <Input placeholder="Confirm password" secureTextEntry={!show} value={confirm}
                  onChangeText={(t) => { setConfirm(t); setError(null); }} textContentType="newPassword" />
              </Animated.View>
            )}
          </Animated.View>

          {isSignUp && confirm.length > 0 && password !== confirm && (
            <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.red, marginTop: 8 }}>Passwords don't match.</Text>
          )}
          {isSignUp && password.length > 0 && password.length < 6 && (
            <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.body, marginTop: 8 }}>At least 6 characters.</Text>
          )}
          {error && <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.red, marginTop: 16 }}>{error}</Text>}
          {info && <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.success, marginTop: 16 }}>{info}</Text>}

          {!isSignUp && (
            <Pressable onPress={forgot} style={{ alignSelf: 'flex-end', marginTop: 16 }} hitSlop={8}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.primary }}>Forgot password?</Text>
            </Pressable>
          )}

          <View style={{ flex: 1 }} />
          <Button title={isSignUp ? 'Create Account' : 'Sign In'} disabled={!valid} loading={busy} onPress={submit} />
          <Text style={[s.body, { textAlign: 'center', marginVertical: 16 }]}>
            {isSignUp ? 'Already have an account? ' : 'New to SalonMate? '}
            <Text style={{ color: colors.primary, fontFamily: fonts.medium }}
              onPress={() => { setMode(isSignUp ? 'signin' : 'signup'); setError(null); setInfo(null); setConfirm(''); }}>
              {isSignUp ? 'Sign in' : 'Create an account'}
            </Text>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
