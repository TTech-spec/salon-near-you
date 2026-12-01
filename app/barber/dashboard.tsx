import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmSheet } from '../../components/BottomSheet';
import { enterItem } from '../../components/motion';
import { Button, Empty } from '../../components/ui';
import { cardShadow, colors, fonts, radius } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { coverPhotos } from '../../lib/data';
import type { Booking, BookingStatus } from '../../lib/db';
import { cancelBooking } from '../../lib/db';
import { completeBooking, hoursSummary, setSalonStatus, useMySalon, useSalonBookings } from '../../lib/salons';

const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** Salon owner's home: open/closed switch, stats and incoming bookings. */
export default function BarberDashboard() {
  const { user } = useAuth();
  const { salon, loading } = useMySalon(user?.uid);
  const bookings = useSalonBookings(salon?.id);
  const [tab, setTab] = useState<BookingStatus>('upcoming');
  const [confirm, setConfirm] = useState<{ booking: Booking; action: 'complete' | 'cancel' } | null>(null);

  if (loading) return <SafeAreaView style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color={colors.primary} /></SafeAreaView>;
  if (!salon) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white, padding: 16 }}>
        <Empty icon="storefront-outline" text="You haven't registered a salon yet." />
        <Button title="Register your salon" onPress={() => router.replace('/barber/register')} style={{ marginTop: 24 }} />
      </SafeAreaView>
    );
  }

  const today = todayIso();
  const todays = bookings.filter((b) => b.date === today && b.status === 'upcoming');
  const upcoming = bookings.filter((b) => b.status === 'upcoming');
  const earned = bookings.filter((b) => b.status === 'completed').reduce((a, b) => a + (b.total || 0), 0);
  const list = bookings.filter((b) => b.status === tab);
  const isOpen = salon.status === 'active';
  const serviceName = (id: string) => salon.menu.find((m) => m.id === id)?.name ?? id;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F7F8FA' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} accessibilityLabel="Back" hitSlop={10}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...cardShadow }}>
            <Ionicons name="chevron-back" size={20} color={colors.heading} />
          </Pressable>
          <Text style={{ flex: 1, fontFamily: fonts.bold, fontSize: 20, color: colors.heading }}>My salon</Text>
        </View>

        {/* Salon card */}
        <Animated.View entering={enterItem(0)} style={{ backgroundColor: colors.white, borderRadius: 18, overflow: 'hidden', ...cardShadow }}>
          <Image source={coverPhotos[salon.coverIndex] ?? coverPhotos[0]} contentFit="cover" style={{ height: 120 }} />
          <View style={{ padding: 16, gap: 6 }}>
            <Text style={{ fontFamily: fonts.bold, fontSize: 18, color: colors.heading }}>{salon.name}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.body }}>{salon.address}, {salon.city}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.body }}>{hoursSummary(salon.hours)} · {salon.menu.length} services</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, padding: 12, borderRadius: 12, backgroundColor: isOpen ? '#E8F8EE' : colors.input }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: isOpen ? '#1E7A45' : colors.heading }}>{isOpen ? 'Accepting bookings' : 'Paused'}</Text>
                <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.body }}>{isOpen ? 'Customers can find and book you' : 'Hidden from customers'}</Text>
              </View>
              <Switch value={isOpen} onValueChange={(v) => setSalonStatus(salon.id, v ? 'active' : 'paused')}
                trackColor={{ true: '#2ECC71', false: colors.disabled }} thumbColor={colors.white} {...({ activeThumbColor: colors.white } as object)} />
            </View>
          </View>
        </Animated.View>

        {/* Stats */}
        <Animated.View entering={enterItem(1)} style={{ flexDirection: 'row', gap: 10 }}>
          <Stat label="Today" value={String(todays.length)} icon="today-outline" />
          <Stat label="Upcoming" value={String(upcoming.length)} icon="calendar-outline" />
          <Stat label="Earned" value={`$${earned.toFixed(0)}`} icon="wallet-outline" />
        </Animated.View>

        {/* Tabs */}
        <View style={{ flexDirection: 'row', backgroundColor: colors.input, borderRadius: 12, padding: 4 }}>
          {(['upcoming', 'completed', 'cancelled'] as BookingStatus[]).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} accessibilityRole="tab" accessibilityState={{ selected: tab === t }}
              style={{ flex: 1, height: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === t ? colors.white : 'transparent' }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: tab === t ? colors.heading : colors.body, textTransform: 'capitalize' }}>{t}</Text>
            </Pressable>
          ))}
        </View>

        {list.length === 0 && <Empty icon="calendar-clear-outline" text={tab === 'upcoming' ? 'No upcoming bookings yet. Share your salon so customers can find you.' : `No ${tab} bookings.`} />}
        {list.map((b, i) => (
          <Animated.View key={b.id} entering={enterItem(i)} exiting={FadeOut.duration(150)} layout={LinearTransition}
            style={{ backgroundColor: colors.white, borderRadius: 16, padding: 14, gap: 12, ...cardShadow }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 52, alignItems: 'center', paddingVertical: 6, borderRadius: 12, backgroundColor: b.date === today ? colors.primary : '#EAF0FF' }}>
                <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: b.date === today ? '#DCE5FF' : colors.primary }}>
                  {new Date(`${b.date}T00:00`).toLocaleDateString(undefined, { month: 'short' })}
                </Text>
                <Text style={{ fontFamily: fonts.bold, fontSize: 18, color: b.date === today ? colors.white : colors.primary }}>{Number(b.date.slice(8))}</Text>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.heading }}>{b.customerName ?? 'Customer'}</Text>
                <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.body }}>{b.time} · {b.serviceIds.map(serviceName).join(', ')}</Text>
              </View>
              <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.heading }}>${(b.total || 0).toFixed(0)}</Text>
            </View>
            {b.status === 'upcoming' && (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable onPress={() => setConfirm({ booking: b, action: 'cancel' })}
                  style={{ flex: 1, height: 42, borderRadius: radius.md, backgroundColor: '#FDECEA', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: '#C0392B' }}>Cancel</Text>
                </Pressable>
                <Pressable onPress={() => setConfirm({ booking: b, action: 'complete' })}
                  style={{ flex: 1, height: 42, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}>
                  <Ionicons name="checkmark" size={16} color={colors.white} />
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.white }}>Mark done</Text>
                </Pressable>
              </View>
            )}
          </Animated.View>
        ))}
      </ScrollView>

      <ConfirmSheet visible={!!confirm} onClose={() => setConfirm(null)}
        destructive={confirm?.action === 'cancel'} icon={confirm?.action === 'cancel' ? 'close-circle-outline' : 'checkmark-circle-outline'}
        title={confirm?.action === 'cancel' ? 'Cancel this booking?' : 'Mark as completed?'}
        message={confirm ? `${confirm.booking.customerName ?? 'Customer'} · ${confirm.booking.date} at ${confirm.booking.time}` : ''}
        confirmLabel={confirm?.action === 'cancel' ? 'Yes, cancel' : 'Mark completed'} cancelLabel="Back"
        onConfirm={async () => {
          if (!confirm) return;
          const { booking, action } = confirm; setConfirm(null);
          try { action === 'cancel' ? await cancelBooking(booking.id) : await completeBooking(booking.id); } catch (e: any) { console.warn(e.message); }
        }} />
    </SafeAreaView>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 6, ...cardShadow }}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={{ fontFamily: fonts.bold, fontSize: 20, color: colors.heading }}>{value}</Text>
      <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.body }}>{label}</Text>
    </View>
  );
}
