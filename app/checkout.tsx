import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { money, StepHeader } from '../components/booking';
import { Field } from '../components/Field';
import { enterItem, PressableScale } from '../components/motion';
import { AppBar, Button, s } from '../components/ui';
import { cardShadow, colors, fonts } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { useBooking } from '../lib/booking';
import { getStylist, menuOf } from '../lib/data';
import { createBooking } from '../lib/db';
import { useSalons } from '../lib/salons';

const METHODS = [
  { id: 'card', label: 'Card', sub: 'Debit or credit', icon: 'card-outline' },
  { id: 'salon', label: 'At salon', sub: 'Cash / POS', icon: 'storefront-outline' },
  { id: 'apple', label: 'Apple Pay', sub: 'Coming soon', icon: 'logo-apple', soon: true },
  { id: 'google', label: 'Google Pay', sub: 'Coming soon', icon: 'logo-google', soon: true },
] as const;
const FEE = 2;

/** Booking step 3 (redesign): summary card, payment tiles, one clear "Confirm & pay" button. */
export default function ReviewAndPay() {
  const { user } = useAuth();
  const { draft, reset } = useBooking();
  const { getSalon } = useSalons();
  const salon = getSalon(draft.salonId);
  const chosen = menuOf(salon).filter((x) => draft.serviceIds.includes(x.id));
  const total = chosen.reduce((a, x) => a + x.price, 0) + FEE;
  const stylist = !draft.stylistId || draft.stylistId === 'any' ? 'Any stylist' : getStylist(draft.stylistId)?.name ?? 'Any stylist';

  const [method, setMethod] = useState<string>('card');
  const [card, setCard] = useState({ number: '', name: '', exp: '', cvv: '' });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const cardValid = card.number.replace(/\s/g, '').length >= 12 && card.name.trim().length > 1 && /^\d\d\/\d\d$/.test(card.exp) && card.cvv.length >= 3;
  const canPay = method === 'salon' || (method === 'card' && cardValid);

  async function pay() {
    if (!user) { router.push('/sign-in'); return; }
    if (!salon || !draft.date || !draft.time) return;
    setBusy(true);
    try {
      // Payment is simulated: the booking is saved and no money moves. Add Paystack/Stripe before going live.
      const id = await createBooking({
        userId: user.uid, salonId: salon.id, serviceIds: draft.serviceIds, stylistId: draft.stylistId ?? 'any',
        date: draft.date, time: draft.time, total, paymentMethod: method,
        customerName: user.displayName || user.email || 'Customer',
      });
      reset();
      router.replace({ pathname: '/confirmed', params: { id } });
    } catch (e: any) {
      setFailed(e?.message ?? 'Payment could not be processed.');
    } finally { setBusy(false); }
  }

  if (!salon || !draft.date || !draft.time) return <SafeAreaView style={s.screen}><AppBar title="Review & pay" /></SafeAreaView>;
  const when = new Date(`${draft.date}T00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F7F8FA' }}>
      <StepHeader title="Review & pay" step={3} label="Review" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 130, gap: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Summary */}
        <Animated.View entering={enterItem(0)} style={{ backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 14, ...cardShadow }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Image source={salon.image} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 14 }} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.heading }}>{salon.name}</Text>
              <Text numberOfLines={1} style={{ fontFamily: fonts.regular, fontSize: 13, color: '#5B6170' }}>{salon.address}</Text>
            </View>
            <PressableScale onPress={() => router.back()} accessibilityLabel="Change date or time" hitSlop={8}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.primary }}>Edit</Text>
            </PressableScale>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Tile label="Date & time" value={`${when}\n${draft.time.replace(/^0/, '')}`} />
            <Tile label="Stylist" value={stylist} />
          </View>
          <View style={{ height: 1, backgroundColor: '#EEF0F4' }} />
          <View style={{ gap: 8 }}>
            {chosen.map((x) => <Line key={x.id} k={x.name} v={money(x.price)} />)}
            <Line k="Booking fee" v={money(FEE)} />
          </View>
          <View style={{ height: 1, backgroundColor: '#EEF0F4' }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.heading }}>Total</Text>
            <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: colors.heading }}>{money(total)}</Text>
          </View>
        </Animated.View>

        {/* Payment */}
        <Animated.View entering={enterItem(1)} style={{ gap: 10 }}>
          <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.heading }}>Pay with</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {METHODS.map((m) => {
              const on = method === m.id;
              const soon = 'soon' in m && m.soon;
              return (
                <PressableScale key={m.id} scaleTo={0.96} disabled={soon} onPress={() => setMethod(m.id)}
                  accessibilityRole="radio" accessibilityState={{ checked: on, disabled: soon }}
                  style={{ width: '48.8%', height: 64, borderRadius: 14, borderWidth: 1.5, borderColor: on ? colors.primary : '#EEF0F4',
                    backgroundColor: on ? '#EAF0FF' : colors.white, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, opacity: soon ? 0.6 : 1 }}>
                  <Ionicons name={m.icon} size={22} color={on ? colors.primary : colors.heading} />
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.heading }}>{m.label}</Text>
                    <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: '#5B6170' }}>{m.sub}</Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>
          {method === 'card' && (
            <Animated.View entering={FadeIn.duration(250)} style={{ gap: 12, marginTop: 6 }}>
              <Field label="Card number" icon="card-outline" placeholder="1234 5678 9012 3456" keyboardType="number-pad" value={card.number}
                onChangeText={(v) => setCard({ ...card, number: v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim() })} />
              <Field label="Name on card" icon="person-outline" placeholder="As shown on the card" value={card.name} onChangeText={(v) => setCard({ ...card, name: v })} autoCapitalize="words" />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Field label="Expiry" icon="calendar-outline" placeholder="MM/YY" keyboardType="number-pad" value={card.exp}
                    onChangeText={(v) => { const d = v.replace(/\D/g, '').slice(0, 4); setCard({ ...card, exp: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }); }} />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="CVV" icon="lock-closed-outline" placeholder="123" keyboardType="number-pad" secureTextEntry value={card.cvv}
                    onChangeText={(v) => setCard({ ...card, cvv: v.replace(/\D/g, '').slice(0, 4) })} />
                </View>
              </View>
            </Animated.View>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <Ionicons name="shield-checkmark-outline" size={15} color="#5B6170" />
            <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: '#5B6170' }}>Free cancellation up to 2 hours before</Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: 28, backgroundColor: '#F7F8FA' }}>
        <Button title={method === 'salon' ? `Confirm booking · ${money(total)}` : `Confirm & pay ${money(total)}`}
          disabled={!canPay} loading={busy} onPress={pay} style={{ height: 56, borderRadius: 16 }} />
      </View>

      <Modal visible={!!failed} transparent animationType="fade" onRequestClose={() => setFailed(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 26 }}>
          <Animated.View entering={ZoomIn.springify().damping(16)} style={{ backgroundColor: colors.white, borderRadius: 20, padding: 24, alignItems: 'center', gap: 12 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDECEA' }}>
              <Ionicons name="close" size={32} color={colors.red} />
            </View>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading }}>Payment failed</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: '#5B6170', textAlign: 'center' }}>{failed}</Text>
            <Button title="Try again" onPress={() => { setFailed(null); pay(); }} />
            <Button title="Change payment method" variant="outline" onPress={() => setFailed(null)} />
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#F7F8FA', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, gap: 2 }}>
      <Text style={{ fontFamily: fonts.regular, fontSize: 11, color: '#5B6170' }}>{label}</Text>
      <Text numberOfLines={2} style={{ fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.heading }}>{value}</Text>
    </View>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: '#5B6170' }}>{k}</Text>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.heading }}>{v}</Text>
    </View>
  );
}
