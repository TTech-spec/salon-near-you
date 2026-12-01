import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { money } from '../components/booking';
import { PressableScale } from '../components/motion';
import { openDirections } from '../components/osm';
import { Button } from '../components/ui';
import { colors, fonts } from '../constants/theme';
import { getStylist, menuOf } from '../lib/data';
import { Booking, getBooking } from '../lib/db';
import { useSalons } from '../lib/salons';

const to24 = (t: string) => { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return { h, m }; };
const pad = (n: number) => String(n).padStart(2, '0');

/** "You're booked!" ticket (redesign step 4). */
export default function Confirmed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getSalon } = useSalons();
  const [b, setB] = useState<Booking | null>(null);
  useEffect(() => { if (id) getBooking(id).then(setB).catch((e) => console.warn('confirmed', e.message)); }, [id]);

  const salon = getSalon(b?.salonId);
  const items = b ? menuOf(salon).filter((m) => b.serviceIds.includes(m.id)) : [];
  const mins = items.reduce((a, m) => a + m.duration, 0) || 60;
  const stylist = b && b.stylistId !== 'any' ? getStylist(b.stylistId) : undefined;
  const code = id ? `SM-${id.slice(0, 4).toUpperCase()}` : '';

  let range = '', calStart = '', calEnd = '';
  if (b) {
    const { h, m } = to24(b.time);
    const start = new Date(`${b.date}T${pad(h)}:${pad(m)}:00`);
    const end = new Date(start.getTime() + mins * 60000);
    const fmt = (d: Date) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    range = `${fmt(start)} – ${fmt(end)}`;
    const g = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    calStart = g(start); calEnd = g(end);
  }

  function addToCalendar() {
    if (!b || !salon) return;
    const q = new URLSearchParams({
      action: 'TEMPLATE', text: `${items.map((i) => i.name).join(' + ') || 'Appointment'} at ${salon.name}`,
      dates: `${calStart}/${calEnd}`, details: `Booking code ${code} · booked with SalonMate`, location: salon.address,
    });
    Linking.openURL(`https://calendar.google.com/calendar/render?${q.toString()}`);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        <View style={{ alignItems: 'center', gap: 12, marginTop: 40 }}>
          <Animated.View entering={ZoomIn.springify().damping(9)}
            style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
              borderWidth: 12, borderColor: 'rgba(255,255,255,0.25)' }}>
            <Ionicons name="checkmark" size={38} color={colors.primary} />
          </Animated.View>
          <Animated.Text entering={FadeIn.delay(200)} style={{ fontFamily: fonts.bold, fontSize: 26, color: colors.white, marginTop: 6 }}>You're booked!</Animated.Text>
          <Animated.Text entering={FadeIn.delay(300)} style={{ fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: '#DCE5FF', textAlign: 'center' }}>
            Your appointment is confirmed. See you soon.
          </Animated.Text>
        </View>

        {/* Ticket */}
        <Animated.View entering={FadeInDown.delay(350).springify().damping(16)}
          style={{ marginTop: 28, backgroundColor: colors.white, borderRadius: 22, overflow: 'hidden',
            shadowColor: '#0B0C15', shadowOpacity: 0.25, shadowRadius: 24, shadowOffset: { width: 0, height: 16 }, elevation: 12 }}>
          {!b ? (
            <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={colors.primary} /></View>
          ) : (
            <>
              <View style={{ padding: 20, gap: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  {stylist?.image ? (
                    <Image source={stylist.image} contentFit="cover" style={{ width: 48, height: 48, borderRadius: 24 }} />
                  ) : salon ? (
                    <Image source={salon.image} contentFit="cover" style={{ width: 48, height: 48, borderRadius: 24 }} />
                  ) : null}
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.heading }}>{salon?.name ?? 'Your salon'}</Text>
                    <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: '#5B6170' }}>with {stylist?.name ?? 'any available stylist'}</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
                  <Info label="Date" value={new Date(`${b.date}T00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })} />
                  <Info label="Time" value={range} />
                  <Info label="Services" value={items.map((i) => i.name).join(', ') || '—'} />
                  <Info label={b.paymentMethod === 'salon' ? 'Pay at salon' : 'Paid'} value={money(b.total)} />
                </View>
              </View>
              {/* Perforation */}
              <View style={{ height: 20, justifyContent: 'center' }}>
                <View style={{ position: 'absolute', left: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.primary }} />
                <View style={{ position: 'absolute', right: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.primary }} />
                <View style={{ marginHorizontal: 20, borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#E3E6EE' }} />
              </View>
              <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ gap: 2 }}>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 11, color: '#5B6170' }}>Booking code</Text>
                  <Text style={{ fontFamily: fonts.bold, fontSize: 18, letterSpacing: 2, color: colors.heading }}>{code}</Text>
                </View>
                <PressableScale onPress={addToCalendar} scaleTo={0.94}
                  style={{ height: 40, paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#EAF0FF', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="calendar-outline" size={16} color="#1A47D6" />
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: '#1A47D6' }}>Add to calendar</Text>
                </PressableScale>
              </View>
            </>
          )}
        </Animated.View>

        <View style={{ flex: 1 }} />
        <Animated.View entering={FadeIn.delay(500)} style={{ gap: 10, marginBottom: 16 }}>
          <Button title="View my bookings" variant="light" onPress={() => { router.dismissAll(); router.replace('/bookings'); }} />
          {salon && (
            <PressableScale onPress={() => openDirections(salon.lat, salon.lng)}
              style={{ height: 48, borderRadius: 14, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Ionicons name="navigate-outline" size={18} color={colors.white} />
              <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>Get directions</Text>
            </PressableScale>
          )}
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ width: '50%', gap: 2, paddingRight: 8 }}>
      <Text style={{ fontFamily: fonts.regular, fontSize: 11, color: '#5B6170' }}>{label}</Text>
      <Text numberOfLines={2} style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.heading }}>{value}</Text>
    </View>
  );
}
