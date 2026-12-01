import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { colors, fonts } from '../constants/theme';
import { useAuth } from '../lib/auth';

/** Figma "Splash Screen": SalonMate logo on primary blue. */
export default function Splash() {
  const { user, loading } = useAuth();
  const [done, setDone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDone(true), 1200); return () => clearTimeout(t); }, []);

  if (done && !loading) return <Redirect href={user ? '/home' : '/sign-in'} />;
  return (
    <View style={{ flex: 1, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
      <StatusBar style="light" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Animated.View entering={ZoomIn.springify().damping(12)}><Ionicons name="cut" size={30} color={colors.white} /></Animated.View>
        <Animated.Text entering={FadeIn.delay(250).duration(500)} style={{ fontFamily: fonts.bold, fontSize: 26, color: colors.white }}>SalonMate</Animated.Text>
      </View>
    </View>
  );
}
