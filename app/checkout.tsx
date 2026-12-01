import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { AppBar, Button, Card, H, Input, s } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { useBooking } from '../lib/booking';
import { getStylist, menuOf } from '../lib/data';
import { useSalons } from '../lib/salons';
import { createBooking } from '../lib/db';

const METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: 'card-outline' },
  { id: 'apple', label: 'Apple Pay', icon: 'logo-apple' },
  { id: 'google', label: 'Google Pay', icon: 'logo-google' },
  { id: 'salon', label: 'Pay at Salon', icon: 'storefront-outline' },
] as const;

/** Figma "Checkout Screen" + "Select Payment" + Successful / Failed popups. */
export default function Checkout() {
  const { user } = useAuth();
  const { draft, reset } = useBooking();
  const { getSalon } = useSalons();
  const salon = getSalon(draft.salonId);
  const chosen = menuOf(salon).filter((x) => draft.serviceIds.includes(x.id));
  const subtotal = chosen.reduce((a, x) => a + x.price, 0);
  const fee = 2;
  const total = subtotal + fee;
  const stylist = draft.stylistId === 'any' ? 'Any Stylist' : draft.stylistId === 'multiple' ? 'Multiple Stylists' : getStylist(draft.stylistId)?.name;

  const [method, setMethod] = useState<string>('card');
  const [card, setCard] = useState({ number: '', name: '', exp: '', cvv: '' });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<null | { ok: true; id: string } | { ok: false; msg: string }>(null);
  const cardValid = card.number.replace(/\s/g, '').length >= 12 && card.name && /^\d\d\/\d\d$/.test(card.exp) && card.cvv.length >= 3;

  async function pay() {
    if (!user || !salon || !draft.date || !draft.time) return;
    setBusy(true);
    try {
      // Payment is simulated. Plug in Stripe (via a Firebase Cloud Function) before going live.
      const id = await createBooking({
        userId: user.uid, salonId: salon.id, serviceIds: draft.serviceIds, stylistId: draft.stylistId ?? 'any',
        date: draft.date, time: draft.time, total, paymentMethod: method,
        customerName: user.displayName || user.email || 'Customer',
      });
      setResult({ ok: true, id });
    } catch (e: any) {
      setResult({ ok: false, msg: e.message ?? 'Payment could not be processed.' });
    } finally { setBusy(false); }
  }

  if (!salon) return <SafeAreaView style={s.screen}><AppBar title="Checkout" /></SafeAreaView>;
  const when = draft.date ? new Date(`${draft.date}T00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';

  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="Checkout" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 24, gap: 16, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
        <Card>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Image source={salon.image} style={{ width: 64, height: 64, borderRadius: radius.md }} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.heading }}>{salon.name}</Text>
              <Text style={s.body}>{salon.address}</Text>
            </View>
          </View>
        </Card>
        <H style={{ fontSize: 16 }}>Booking Details</H>
        <Row k="Date" v={when} /><Row k="Time" v={draft.time ?? ''} /><Row k="Stylist" v={stylist ?? ''} />
        <H style={{ fontSize: 16 }}>Services</H>
        {chosen.map((x) => <Row key={x.id} k={x.name} v={`$${x.price.toFixed(2)}`} />)}
        <Row k="Booking fee" v={`$${fee.toFixed(2)}`} />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row k="Total" v={`$${total.toFixed(2)}`} bold />

        <H style={{ fontSize: 16, marginTop: 8 }}>Payment Method</H>
        {METHODS.map((m) => (
          <Pressable key={m.id} onPress={() => setMethod(m.id)}
            style={{ height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: method === m.id ? colors.primary : colors.border,
              paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Ionicons name={m.icon as any} size={22} color={colors.heading} />
            <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.heading }}>{m.label}</Text>
            <Ionicons name={method === m.id ? 'radio-button-on' : 'radio-button-off'} size={20} color={method === m.id ? colors.primary : colors.disabled} />
          </Pressable>
        ))}
        {method === 'card' && (
          <Animated.View entering={FadeIn.duration(250)} style={{ gap: 12 }}>
            <Input placeholder="Card number" keyboardType="number-pad" value={card.number}
              onChangeText={(v) => setCard({ ...card, number: v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim() })} />
            <Input placeholder="Cardholder name" value={card.name} onChangeText={(v) => setCard({ ...card, name: v })} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Input style={{ flex: 1 }} placeholder="MM/YY" keyboardType="number-pad" value={card.exp}
                onChangeText={(v) => { const d = v.replace(/\D/g, '').slice(0, 4); setCard({ ...card, exp: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }); }} />
              <Input style={{ flex: 1 }} placeholder="CVV" keyboardType="number-pad" secureTextEntry value={card.cvv}
                onChangeText={(v) => setCard({ ...card, cvv: v.replace(/\D/g, '').slice(0, 4) })} />
            </View>
          </Animated.View>
        )}
      </ScrollView>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 37 }}>
        <Button title={`Pay $${total.toFixed(2)}`} loading={busy} disabled={method === 'card' && !cardValid} onPress={pay} />
      </View>

      <Modal visible={!!result} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 26 }}>
          <Animated.View entering={ZoomIn.springify().damping(16)} style={{ backgroundColor: colors.white, borderRadius: radius.lg, padding: 24, alignItems: 'center', gap: 12 }}>
            <Animated.View entering={ZoomIn.delay(200).springify().damping(8)} style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: result?.ok ? colors.primary : colors.red }}>
              <Ionicons name={result?.ok ? 'checkmark' : 'close'} size={34} color={colors.white} />
            </Animated.View>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading }}>
              {result?.ok ? 'Your booking is confirmed!' : 'Payment Failed'}
            </Text>
            <Text style={[s.body, { textAlign: 'center', lineHeight: 21 }]}>
              {result?.ok ? `See you at ${salon.name} on ${when} at ${draft.time}.` : result && !result.ok ? result.msg : ''}
            </Text>
            {result?.ok ? (
              <>
                <Button title="View Receipt" onPress={() => { const id = result.id; setResult(null); reset(); router.replace({ pathname: '/receipt', params: { id } }); }} />
                <Button title="Back to Home" variant="outline" onPress={() => { setResult(null); reset(); router.dismissAll(); router.replace('/home'); }} />
              </>
            ) : (
              <>
                <Button title="Try Again" onPress={() => { setResult(null); pay(); }} />
                <Button title="Change Payment Method" variant="outline" onPress={() => setResult(null)} />
              </>
            )}
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={[s.body, bold && { color: colors.heading, fontFamily: fonts.semibold, fontSize: 16 }]}>{k}</Text>
      <Text style={{ fontFamily: bold ? fonts.semibold : fonts.medium, fontSize: bold ? 16 : 14, color: colors.heading }}>{v}</Text>
    </View>
  );
}
