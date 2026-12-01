import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { enterItem, PressableScale } from '../components/motion';
import { AppBar, Button, H, s } from '../components/ui';
import { cardShadow, colors, fonts, radius } from '../constants/theme';
import { useBooking } from '../lib/booking';
import { timeSlots } from '../lib/data';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (v: string) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Figma "Date and Time Selection" + "Calendar Popup - More dates". */
export default function DateTime() {
  const { draft, update } = useBooking();
  const [calendar, setCalendar] = useState(false);
  const days = useMemo(() => Array.from({ length: 4 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; }), []);
  const selected = draft.date;
  // Deterministic "booked" slots per day so the UI shows the unavailable state.
  const unavailable = (t: string) => !!selected && (fromIso(selected).getDate() + timeSlots.indexOf(t)) % 4 === 0;

  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="Date and Time" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 120 }}>
        <H style={{ fontSize: 16 }}>Select Date</H>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {days.map((d) => {
            const on = selected === iso(d);
            return (
              <PressableScale key={iso(d)} scaleTo={0.94} onPress={() => update({ date: iso(d), time: undefined })}
                style={{ flex: 1, height: 72, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 4,
                  backgroundColor: on ? colors.primaryTint : colors.white, borderWidth: 1, borderColor: on ? colors.primary : colors.border, ...cardShadow }}>
                <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: on ? colors.primary : colors.body }}>{DOW[d.getDay()]}</Text>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: on ? colors.primary : colors.heading }}>{d.getDate()}</Text>
              </PressableScale>
            );
          })}
          <Pressable onPress={() => setCalendar(true)}
            style={{ flex: 1, height: 72, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...cardShadow }}>
            <Ionicons name="calendar-outline" size={20} color={colors.heading} />
            <Text style={{ fontFamily: fonts.regular, fontSize: 10, color: colors.body, textAlign: 'center' }}>More dates</Text>
          </Pressable>
        </View>
        {selected && !days.some((d) => iso(d) === selected) && (
          <Text style={[s.body, { color: colors.primary }]}>Selected: {fromIso(selected).toDateString()}</Text>
        )}

        <H style={{ fontSize: 16, marginTop: 8 }}>Select Time</H>
        {!selected && <Text style={s.body}>Pick a date to see available times.</Text>}
        {selected && timeSlots.map((t, i) => {
          const off = unavailable(t);
          const on = draft.time === t;
          return (
            <Animated.View key={`${selected}-${t}`} entering={enterItem(i)}>
            <PressableScale disabled={off} onPress={() => update({ time: t })}
              style={{ height: 48, borderRadius: radius.md, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                borderWidth: 1, borderColor: on ? colors.primary : colors.border, backgroundColor: off ? colors.input : on ? colors.primaryTint : colors.white }}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: off ? colors.placeholder : colors.heading }}>{t}</Text>
              <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: off ? colors.placeholder : colors.success }}>{off ? 'Unavailable' : 'Available'}</Text>
            </PressableScale>
            </Animated.View>
          );
        })}
      </ScrollView>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 37 }}>
        <Button title="Confirm Appointment" disabled={!draft.date || !draft.time} onPress={() => router.push('/checkout')} />
      </View>
      <CalendarPopup visible={calendar} value={selected} onClose={() => setCalendar(false)}
        onPick={(v) => { update({ date: v, time: undefined }); setCalendar(false); }} />
    </SafeAreaView>
  );
}

function CalendarPopup({ visible, value, onClose, onPick }: { visible: boolean; value?: string; onClose: () => void; onPick: (v: string) => void }) {
  const [offset, setOffset] = useState(0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const lead = month.getDay();
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
      <View style={{ backgroundColor: colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Pressable disabled={offset === 0} onPress={() => setOffset(offset - 1)} hitSlop={10}>
            <Ionicons name="chevron-back" size={22} color={offset === 0 ? colors.disabled : colors.heading} />
          </Pressable>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: colors.heading }}>
            {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </Text>
          <Pressable onPress={() => setOffset(offset + 1)} hitSlop={10}><Ionicons name="chevron-forward" size={22} color={colors.heading} /></Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {DOW.map((d) => <Text key={d} style={{ width: `${100 / 7}%`, textAlign: 'center', fontFamily: fonts.medium, fontSize: 12, color: colors.body, marginBottom: 8 }}>{d}</Text>)}
          {cells.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={{ width: `${100 / 7}%`, height: 44 }} />;
            const past = d < today;
            const on = value === iso(d);
            return (
              <Pressable key={iso(d)} disabled={past} onPress={() => onPick(iso(d))} style={{ width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.primary : 'transparent' }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: on ? colors.white : past ? colors.disabled : colors.heading }}>{d.getDate()}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}
