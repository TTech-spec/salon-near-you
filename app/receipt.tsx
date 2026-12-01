import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, s } from '../components/ui';
import { colors, fonts } from '../constants/theme';
import { getStylist, menuOf } from '../lib/data';
import { useSalons } from '../lib/salons';
import type { Booking } from '../lib/db';
import { db } from '../lib/firebase';

/** Figma "Receipt" screen. */
export default function Receipt() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [b, setB] = useState<Booking | null>(null);
  const { getSalon } = useSalons();
  useEffect(() => { if (id) getDoc(doc(db, 'bookings', id)).then((d) => d.exists() && setB({ id: d.id, ...(d.data() as any) })); }, [id]);

  if (!b) return <SafeAreaView style={s.screen}><AppBar title="Receipt" /><ActivityIndicator style={{ marginTop: 40 }} /></SafeAreaView>;
  const salon = getSalon(b.salonId);
  const rows: [string, string][] = [
    ['Booking ID', b.id.slice(0, 8).toUpperCase()], ['Salon', salon?.name ?? ''], ['Date', b.date], ['Time', b.time],
    ['Stylist', getStylist(b.stylistId)?.name ?? (b.stylistId === 'multiple' ? 'Multiple Stylists' : 'Any Stylist')],
    ...menuOf(salon).filter((x) => b.serviceIds.includes(x.id)).map((x) => [x.name, `$${x.price.toFixed(2)}`] as [string, string]),
    ['Payment', b.paymentMethod], ['Total', `$${b.total.toFixed(2)}`],
  ];
  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="Receipt" />
      <View style={{ padding: 16, gap: 14, flex: 1 }}>
        <View style={{ alignItems: 'center', gap: 8, marginVertical: 16 }}>
          <Ionicons name="qr-code-outline" size={140} color={colors.heading} />
          <Text style={[s.body, { textAlign: 'center' }]}>Show this at the salon to check in</Text>
        </View>
        {rows.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={s.body}>{k}</Text>
            <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.heading }}>{v}</Text>
          </View>
        ))}
        <View style={{ flex: 1 }} />
        <Button title="Back to Bookings" onPress={() => { router.dismissAll(); router.replace('/bookings'); }} style={{ marginBottom: 16 }} />
      </View>
    </SafeAreaView>
  );
}
