import {
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../lib/auth';
import { BookingProvider } from '../lib/booking';
import { FiltersProvider } from '../lib/filters';
import { LocationProvider } from '../lib/location';
import { SalonsProvider } from '../lib/salons';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });
  useEffect(() => { if (loaded) SplashScreen.hideAsync().catch(() => {}); }, [loaded]);
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SalonsProvider>
        <LocationProvider>
          <FiltersProvider>
            <BookingProvider>
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#fff' }, animation: 'slide_from_right' }}>
                <Stack.Screen name="index" options={{ animation: 'fade' }} />
                <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
                <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
                <Stack.Screen name="search-location" options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="receipt" options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="barber/register" options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="confirmed" options={{ animation: 'fade', gestureEnabled: false }} />
              </Stack>
            </BookingProvider>
          </FiltersProvider>
        </LocationProvider>
        </SalonsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
