import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { ConfirmSheet } from '../../components/BottomSheet';
import { enterItem } from '../../components/motion';
import { Button, Card, Empty, s } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { menuOf } from '../../lib/data';
import { useSalons } from '../../lib/salons';
import { Booking, BookingStatus, cancelBooking, useBookings } from '../../lib/db';

const tabs: { key: BookingStatus; label: string }[] = [
  { key: 'upcoming', label: 'Upcoming' }, { key: 'completed', label: 'Completed' }, { key: 'cancelled', label: 'Cancelled' },
];

/** Figma "Bookings - Upcoming / Completed / Cancelled". */
export default function Bookings() {
  const { user } = useAuth();
  const all = useBookings(user?.uid);
  const [tab, setTab] = useState<BookingStatus>('upcoming');
  const items = all.filter((b) => b.status === tab);

  return (
    <SafeAreaView edges={['top']} style={s.screen}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading, paddingHorizontal: 16, paddingTop: 16 }}>Bookings</Text>
      <View style={{ flexDirection: 'row', gap: 24, paddingHorizontal: 16, marginTop: 16, borderBottomWidth: 1, borderColor: colors.border }}>
        {tabs.map((t) => (
          <Pressable key={t.key} onPress={() => setTab(t.key)}
            style={{ paddingVertical: 10, borderBottomWidth: 2, borderColor: tab === t.key ? colors.primary : 'transparent' }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: tab === t.key ? colors.primary : colors.body }}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {items.length === 0 && <Empty icon="calendar-outline" text={`No ${tab} bookings yet.`} />}
        {items.map((b, i) => (
          <Animated.View key={`${tab}-${b.id}`} entering={enterItem(i)} exiting={FadeOut.duration(150)} layout={LinearTransition}>
            <BookingCard booking={b} />
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function BookingCard({ booking }: { booking: Booking }) {
  const { getSalon } = useSalons();
  const salon = getSalon(booking.salonId);
  const svc = menuOf(salon).filter((x) => booking.serviceIds.includes(x.id)).map((x) => x.name).join(', ');
  const date = new Date(booking.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const [step, setStep] = useState<'none' | 'confirm' | 'done'>('none');
  const [busy, setBusy] = useState(false);
  const cancel = () => setStep('confirm');
  async function confirmCancel() {
    setBusy(true);
    try { await cancelBooking(booking.id); setStep('done'); } finally { setBusy(false); }
  }
  return (
    <Card style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.heading }}>{date} - {booking.time}</Text>
        {booking.status === 'cancelled' && <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.red }}>Cancelled</Text>}
      </View>
      <View style={{ height: 1, backgroundColor: colors.border }} />
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        {salon && <Image source={salon.image} style={{ width: 72, height: 72, borderRadius: radius.md }} />}
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.heading }}>{salon?.name}</Text>
          <Text style={s.body}>{salon?.address}</Text>
          <Text style={[s.body, { fontSize: 12 }]}>Services: {svc}</Text>
        </View>
      </View>
      {booking.status === 'upcoming' && (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Button title="Cancel Booking" variant="outline" onPress={cancel} style={{ flex: 1, height: 40 }} />
          <Button title="View Receipt" onPress={() => router.push({ pathname: '/receipt', params: { id: booking.id } })} style={{ flex: 1, height: 40 }} />
        </View>
      )}
      {booking.status === 'completed' && (
        <Button title="Book Again" onPress={() => router.push(`/salon/${booking.salonId}`)} style={{ height: 40 }} />
      )}
      {booking.status === 'cancelled' && (
        <Button title="Re-Book" variant="outline" onPress={() => router.push(`/salon/${booking.salonId}`)} style={{ height: 40 }} />
      )}
      <ConfirmSheet visible={step === 'confirm'} onClose={() => setStep('none')} destructive icon="close-circle-outline"
        title="Cancel Booking" message={`Are you sure you want to cancel your booking at ${salon?.name} on ${date}? This can't be undone.`}
        confirmLabel="Yes, Cancel Booking" cancelLabel="Keep Booking" loading={busy} onConfirm={confirmCancel} />
      <ConfirmSheet visible={step === 'done'} onClose={() => setStep('none')} icon="checkmark-circle-outline"
        title="Booking Cancelled" message="Your booking has been cancelled. Would you like to book another time?"
        confirmLabel="Book Again" cancelLabel="Close"
        onConfirm={() => { setStep('none'); router.push(`/salon/${booking.salonId}`); }} />
    </Card>
  );
}
