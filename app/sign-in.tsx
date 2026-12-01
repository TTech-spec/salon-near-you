import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useEffect } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Input } from '../components/ui';
import { colors, fonts } from '../constants/theme';

/** Figma "Sign-in Screen" (node 1:1148). */
export default function SignIn() {
  const insets = useSafeAreaInsets();
  const [contact, setContact] = useState('');
  const zoom = useSharedValue(1.12);
  useEffect(() => { zoom.value = withTiming(1, { duration: 6000, easing: Easing.out(Easing.quad) }); }, []);
  const bg = useAnimatedStyle(() => ({ transform: [{ scale: zoom.value }] }));
  const valid = /\S+@\S+\.\S+/.test(contact.trim());

  const social = (name: string) =>
    Alert.alert(`Continue with ${name}`, `${name} sign-in is coming soon. Please continue with your email for now.`);

  return (
    <View style={{ flex: 1, backgroundColor: colors.black }}>
      <StatusBar style="light" />
      <Animated.View style={[{ position: 'absolute', inset: 0 } as any, bg]}>
        <Image source={require('../assets/figma/signin-bg.png')} contentFit="cover" style={{ flex: 1 }} />
      </Animated.View>
      <LinearGradient colors={['rgba(0,0,0,0)', '#000']} style={{ position: 'absolute', inset: 0 } as any} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <View style={{ paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 34), gap: 24 }}>
          <Animated.Text entering={FadeInDown.delay(150).duration(600)} style={{ fontFamily: fonts.bold, fontSize: 28, lineHeight: 39.2, color: colors.white, maxWidth: 318 }}>
            Book Your Perfect Look in Minutes!
          </Animated.Text>
          <Animated.View entering={FadeInDown.delay(350).duration(600)} style={{ gap: 18 }}>
            <View style={{ gap: 24 }}>
              <Input
                placeholder="Enter your email address."
                value={contact}
                onChangeText={setContact}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
              <Button title="Continue" disabled={!valid} onPress={() => router.push({ pathname: '/password', params: { email: contact.trim() } })} />
            </View>
            <Text style={{ fontFamily: fonts.regular, fontSize: 16, color: colors.white, textAlign: 'center' }}>Or</Text>
            <View style={{ gap: 16 }}>
              <Button title="Continue with Apple" variant="apple" onPress={() => social('Apple')}
                icon={<Image source={require('../assets/figma/apple.png')} style={{ width: 20, height: 20 }} />} />
              <Button title="Continue with Google" variant="google" onPress={() => social('Google')}
                icon={<Image source={require('../assets/figma/google.png')} style={{ width: 20, height: 20 }} />} />
            </View>
            <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: 'rgba(255,255,255,0.8)', textAlign: 'center' }}>
              Own a salon or barbershop?{' '}
              <Text onPress={() => router.push('/barber/register')} style={{ fontFamily: fonts.semibold, color: colors.white, textDecorationLine: 'underline' }}>
                Register your business
              </Text>
            </Text>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
