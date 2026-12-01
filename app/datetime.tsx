import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookingBar, money, StepHeader } from '../components/booking';
import { enterItem, PressableScale } from '../components/motion';
import { colors, fonts } from '../constants/theme';
import { useBooking } from '../lib/booking';
import { getStylist, menuOf, stylists, timeSlots } from '../lib/data';
import { useSalons } from '../lib/salons';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (v: string) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hour24 = (t: string) => { const [hm, ap] = t.split(' '); const h = Number(hm.split(':')[0]) % 12; return ap === 'PM' ? h + 12 : h; };
const short = (t: string) => t.replace(/^0/, '').replace(' AM', '').replace(' PM', '');

/** Booking step 2 (redesign): stylist avatars, date strip and grouped time grid on one screen. */
export default function StylistDateTime() {
  const { draft, update } = useBooking();
  const { getSalon } = useSalons();
  const salon = getSalon(draft.salonId);
  const chosen = menuOf(salon).filter((m) => draft.serviceIds.includes(m.id));
  const total = chosen.reduce((a, m) => a + m.price, 0);

  const [calendar, setCalendar] = useState(false);
  const days = useMemo(() => Array.from({ length: 5 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; }), []);
  const selected = draft.date;
  const stylistId = draft.stylistId ?? 'any';
  // Placeholder availability until salons publish real schedules: a few slots per day show as taken.
  const unavailable = (t: string) => !!selected && (fromIso(selected).getDate() + timeSlots.indexOf(t)) % 4 === 0;
  const groups = [
    { label: 'Morning', slots: timeSlots.filter((t) => hour24(t) < 12) },
    { label: 'Afternoon', slots: timeSlots.filter((t) => hour24(t) >= 12 && hour24(t) < 17) },
    { label: 'Evening', slots: timeSlots.filter((t) => hour24(t) >= 17) },
  ].filter((g) => g.slots.length);

  const people = [{ id: 'any', name: 'Any', image: undefined }, ...stylists.map((x) => ({ id: x.id, name: x.name.split(' ')[0], image: x.image }))];
  const stylistName = stylistId === 'any' ? 'any stylist' : getStylist(stylistId)?.name.split(' ')[0];
  const dateLabel = selected ? fromIso(selected).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
  const monthLabel = (selected ? fromIso(selected) : new Date()).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const ready = !!selected && !!draft.time;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StepHeader title="Book appointment" step={2} label="Stylist & time" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140, gap: 24 }} showsVerticalScrollIndicator={false}>
        {/* Stylists */}
        <View style={{ gap: 12 }}>
          <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.heading }}>Stylist</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
            {people.map((p, i) => {
              const on = stylistId === p.id;
              return (
                <Animated.View key={p.id} entering={enterItem(i)}>
                  <PressableScale scaleTo={0.92} onPress={() => update({ stylistId: p.id })} accessibilityLabel={`Stylist ${p.name}`} accessibilityState={{ selected: on }}
                    style={{ width: 64, alignItems: 'center', gap: 6 }}>
                    <View>
                      {p.image ? (
                        <Image source={p.image} contentFit="cover" style={{ width: 60, height: 60, borderRadius: 30, borderWidth: on ? 2.5 : 0, borderColor: colors.primary }} />
                      ) : (
                        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#EAF0FF', alignItems: 'center', justifyContent: 'center', borderWidth: on ? 2.5 : 0, borderColor: colors.primary }}>
                          <Ionicons name="people-outline" size={24} color={colors.primary} />
                        </View>
                      )}
                      {on && (
                        <Animated.View entering={ZoomIn.springify().damping(12)}
                          style={{ position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.white, alignItems: 'center', justifyContent: 'center' }}>
                          <Ionicons name="checkmark" size={12} color={colors.white} />
                        </Animated.View>
                      )}
                    </View>
                    <Text style={{ fontFamily: on ? fonts.semibold : fonts.regular, fontSize: 12, color: on ? colors.heading : '#5B6170' }}>{p.name}</Text>
                  </PressableScale>
                </Animated.View>
              );
            })}
          </ScrollView>
        </View>

        {/* Dates */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.heading }}>{monthLabel}</Text>
            <Pressable onPress={() => setCalendar(true)} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6 }}>
              <Ionicons name="calendar-outline" size={16} color={colors.primary} />
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.primary }}>Calendar</Text>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {days.map((d) => {
              const on = selected === iso(d);
              return (
                <PressableScale key={iso(d)} scaleTo={0.94} onPress={() => update({ date: iso(d), time: undefined })} accessibilityState={{ selected: on }}
                  style={{ flex: 1, height: 72, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 4,
                    backgroundColor: on ? colors.primary : colors.white, borderWidth: on ? 0 : 1.5, borderColor: '#EEF0F4',
                    ...(on ? { shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 4 } : {}) }}>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: on ? '#DCE5FF' : '#5B6170' }}>{DOW[d.getDay()]}</Text>
                  <Text style={{ fontFamily: fonts.bold, fontSize: 18, color: on ? colors.white : colors.heading }}>{d.getDate()}</Text>
                </PressableScale>
              );
            })}
          </View>
          {selected && !days.some((d) => iso(d) === selected) && (
            <Animated.Text entering={FadeIn} style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.primary }}>Selected: {dateLabel}</Animated.Text>
          )}
        </View>

        {/* Times */}
        <View style={{ gap: 14 }}>
          <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.heading }}>Available times</Text>
          {!selected && <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: '#5B6170' }}>Pick a date to see open times.</Text>}
          {selected && groups.map((g) => (
            <View key={`${selected}-${g.label}`} style={{ gap: 10 }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: '#5B6170', textTransform: 'uppercase', letterSpacing: 0.5 }}>{g.label}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {g.slots.map((t, i) => {
                  const off = unavailable(t);
                  const on = draft.time === t;
                  return (
                    <Animated.View key={t} entering={enterItem(i)} style={{ width: '31.5%' }}>
                      <PressableScale scaleTo={0.94} disabled={off} onPress={() => update({ time: t })}
                        accessibilityLabel={`${t}${off ? ', unavailable' : ''}`} accessibilityState={{ selected: on, disabled: off }}
                        style={{ height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
                          borderStyle: off ? 'dashed' : 'solid', borderColor: on ? colors.primary : off ? '#E3E6EE' : '#EEF0F4',
                          backgroundColor: on ? '#EAF0FF' : off ? '#F7F8FA' : colors.white }}>
                        <Text style={{ fontFamily: on ? fonts.bold : off ? fonts.medium : fonts.semibold, fontSize: 14,
                          color: on ? '#1A47D6' : off ? '#6B7280' : colors.heading, textDecorationLine: off ? 'line-through' : 'none' }}>
                          {short(t)}
                        </Text>
                      </PressableScale>
                    </Animated.View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <BookingBar
        caption={ready ? `${dateLabel} · ${short(draft.time!)} with ${stylistName}` : 'Choose a date and time'}
        amount={money(total)} action="Review" disabled={!ready}
        onPress={() => { if (!draft.stylistId) update({ stylistId: 'any' }); router.push('/checkout'); }} />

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
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} accessibilityLabel="Close calendar" />
      <View style={{ backgroundColor: colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, paddingBottom: 40 }}>
        <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.disabled, marginBottom: 16 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Pressable disabled={offset === 0} onPress={() => setOffset(offset - 1)} hitSlop={10} accessibilityLabel="Previous month">
            <Ionicons name="chevron-back" size={22} color={offset === 0 ? colors.disabled : colors.heading} />
          </Pressable>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: colors.heading }}>
            {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </Text>
          <Pressable onPress={() => setOffset(offset + 1)} hitSlop={10} accessibilityLabel="Next month">
            <Ionicons name="chevron-forward" size={22} color={colors.heading} />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {DOW.map((d) => <Text key={d} style={{ width: `${100 / 7}%`, textAlign: 'center', fontFamily: fonts.medium, fontSize: 12, color: colors.body, marginBottom: 8 }}>{d}</Text>)}
          {cells.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={{ width: `${100 / 7}%`, height: 44 }} />;
            const past = d < today;
            const on = value === iso(d);
            return (
              <Pressable key={iso(d)} disabled={past} onPress={() => onPick(iso(d))} style={{ width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.primary : 'transparent' }}>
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
