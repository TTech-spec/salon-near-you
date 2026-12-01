import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInRight, FadeOutLeft, LinearTransition, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet } from '../../components/BottomSheet';
import { Field, StrengthMeter } from '../../components/Field';
import { PressableScale, useShake } from '../../components/motion';
import { Button } from '../../components/ui';
import { cardShadow, colors, fonts, radius } from '../../constants/theme';
import { authErrorMessage, useAuth } from '../../lib/auth';
import { categories, coverPhotos, Service } from '../../lib/data';
import { DayHours, DAYS, geocode, registerSalon } from '../../lib/salons';

const TIMES = Array.from({ length: 31 }, (_, i) => {
  const mins = 7 * 60 + i * 30; // 7:00 AM .. 10:00 PM
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${((h + 11) % 12) + 1}:${m ? '30' : '00'} ${h < 12 ? 'AM' : 'PM'}`;
});
const DURATIONS = [15, 30, 45, 60, 90, 120];
const SUGGESTED: Omit<Service, 'id'>[] = [
  { name: 'Haircut', duration: 45, price: 25, category: 'haircut' },
  { name: 'Beard Trim', duration: 20, price: 10, category: 'haircut' },
  { name: 'Wash & Blow Dry', duration: 30, price: 15, category: 'styling' },
  { name: 'Braids', duration: 120, price: 60, category: 'styling' },
  { name: 'Manicure', duration: 45, price: 20, category: 'nail' },
];
const DEFAULT_HOURS: DayHours[] = DAYS.map((_, i) => ({ open: i < 6, from: '9:00 AM', to: '8:00 PM' }));
const newId = () => Math.random().toString(36).slice(2, 9);

/** Barber / salon owner registration: account → salon → services → hours & review. */
export default function BarberRegister() {
  const { user, signUp } = useAuth();
  const steps = user ? ['Salon', 'Services', 'Hours'] : ['Account', 'Salon', 'Services', 'Hours'];
  const [step, setStep] = useState(0);
  const current = steps[Math.min(step, steps.length - 1)];
  const { style: shakeStyle, shake } = useShake();

  // Account
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Salon
  const [salonName, setSalonName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [about, setAbout] = useState('');
  const [cover, setCover] = useState(0);
  // Services
  const [menu, setMenu] = useState<Service[]>([]);
  const [editing, setEditing] = useState<Service | null>(null);
  // Hours
  const [hours, setHours] = useState<DayHours[]>(DEFAULT_HOURS);
  const [timePick, setTimePick] = useState<{ day: number; field: 'from' | 'to' } | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const emailOk = /\S+@\S+\.\S+/.test(email.trim());
  const valid: Record<string, boolean> = {
    Account: ownerName.trim().length > 1 && emailOk && password.length >= 6,
    Salon: salonName.trim().length > 1 && phone.replace(/\D/g, '').length >= 7 && address.trim().length > 3 && city.trim().length > 1,
    Services: menu.length > 0,
    Hours: hours.some((h) => h.open),
  };

  async function next() {
    setError(null);
    if (!valid[current]) { shake(); return; }
    if (current === 'Account') {
      setBusy(true);
      // Once the account exists the 'Account' step drops out of `steps`, so index 0 becomes 'Salon': stay on 0.
      try { await signUp(email, password, ownerName); setStep(0); }
      catch (e) { setError(authErrorMessage(e)); shake(); }
      finally { setBusy(false); }
      return;
    }
    if (step < steps.length - 1) { setStep(step + 1); return; }
    await submit();
  }

  async function submit() {
    if (!user) { setError('Please sign in first.'); return; }
    setBusy(true);
    try {
      const pos = (await geocode(`${address}, ${city}`)) ?? (await geocode(city)) ?? { lat: 6.5244, lng: 3.3792 };
      await registerSalon(user.uid, {
        name: salonName.trim(), phone: phone.trim(), address: address.trim(), city: city.trim(), about: about.trim(),
        lat: pos.lat, lng: pos.lng, coverIndex: cover, menu, hours,
      });
      setDone(true);
    } catch (e) { setError(authErrorMessage(e)); shake(); }
    finally { setBusy(false); }
  }

  const shownStep = Math.min(step, steps.length - 1);

  if (done) return <Success salonName={salonName} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F7F8FA' }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable accessibilityLabel={step ? 'Previous step' : 'Close'} hitSlop={10}
              onPress={() => (step ? setStep(step - 1) : router.canGoBack() ? router.back() : router.replace('/sign-in'))}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...cardShadow }}>
              <Ionicons name={step ? 'chevron-back' : 'close'} size={20} color={colors.heading} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.body }}>Register your salon · Step {shownStep + 1} of {steps.length}</Text>
              <Text style={{ fontFamily: fonts.bold, fontSize: 20, color: colors.heading }}>{TITLES[current]}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {steps.map((sName, i) => (
              <View key={sName} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= shownStep ? colors.primary : '#DCE5FF' }} />
            ))}
          </View>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 140, gap: 16 }}>
          <Animated.View key={current} entering={FadeInRight.duration(280)} exiting={FadeOutLeft.duration(150)} style={[{ gap: 16 }, shakeStyle]}>
            {current === 'Account' && (
              <>
                <Intro icon="person-circle-outline" text="First, create your owner account. You'll use it to manage your salon and bookings." />
                <Field label="Your full name" icon="person-outline" placeholder="e.g. Tunde Bakare" value={ownerName} onChangeText={setOwnerName} autoCapitalize="words" />
                <Field label="Email address" icon="mail-outline" placeholder="you@example.com" value={email} onChangeText={setEmail}
                  autoCapitalize="none" keyboardType="email-address" error={email && !emailOk ? 'Enter a valid email address.' : null} />
                <Field label="Password" icon="lock-closed-outline" password placeholder="At least 6 characters" value={password} onChangeText={setPassword} />
                <StrengthMeter password={password} />
                <Pressable onPress={() => router.push({ pathname: '/password', params: { email } })}>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.body, textAlign: 'center' }}>
                    Already have an account? <Text style={{ fontFamily: fonts.semibold, color: colors.primary }}>Sign in first</Text>
                  </Text>
                </Pressable>
              </>
            )}

            {current === 'Salon' && (
              <>
                <Field label="Salon / shop name" icon="storefront-outline" placeholder="e.g. Fresh Cuts Barbershop" value={salonName} onChangeText={setSalonName} autoCapitalize="words" />
                <Field label="Phone number" icon="call-outline" placeholder="e.g. 0803 123 4567" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                <Field label="Street address" icon="location-outline" placeholder="e.g. 12 Admiralty Way, Lekki" value={address} onChangeText={setAddress} />
                <Field label="City" icon="business-outline" placeholder="e.g. Lagos" value={city} onChangeText={setCity} autoCapitalize="words" />
                <Field label="About (optional)" icon="chatbubble-ellipses-outline" placeholder="What makes your salon special?" value={about} onChangeText={setAbout} />
                <View style={{ gap: 8 }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.heading }}>Cover photo</Text>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    {coverPhotos.map((src, i) => (
                      <Pressable key={i} onPress={() => setCover(i)} accessibilityLabel={`Cover photo ${i + 1}`} accessibilityState={{ selected: cover === i }}
                        style={{ flex: 1, height: 84, borderRadius: 12, overflow: 'hidden', borderWidth: 2.5, borderColor: cover === i ? colors.primary : 'transparent' }}>
                        <Image source={src} contentFit="cover" style={{ flex: 1 }} />
                        {cover === i && (
                          <Animated.View entering={ZoomIn} style={{ position: 'absolute', right: 6, top: 6, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                            <Ionicons name="checkmark" size={14} color={colors.white} />
                          </Animated.View>
                        )}
                      </Pressable>
                    ))}
                  </View>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.body }}>Uploading your own photos is coming soon.</Text>
                </View>
              </>
            )}

            {current === 'Services' && (
              <>
                <Intro icon="cut-outline" text="Add the services you offer with their price and how long they take. Customers pick from this list." />
                {SUGGESTED.some((sv) => !menu.some((m) => m.name === sv.name)) && (
                  <View style={{ gap: 8 }}>
                    <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.body }}>Quick add (tap to edit the price later)</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {SUGGESTED.filter((sv) => !menu.some((m) => m.name === sv.name)).map((sv) => (
                        <PressableScale key={sv.name} scaleTo={0.94} onPress={() => setMenu((m) => [...m, { ...sv, id: newId() }])}
                          style={{ height: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.white, borderWidth: 1.5, borderColor: '#E3E6EE', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Ionicons name="add" size={16} color={colors.primary} />
                          <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.heading }}>{sv.name}</Text>
                        </PressableScale>
                      ))}
                    </View>
                  </View>
                )}
                {menu.map((sv) => (
                  <Animated.View key={sv.id} entering={FadeIn} layout={LinearTransition.springify().damping(18)}>
                    <PressableScale scaleTo={0.98} onPress={() => setEditing(sv)}
                      style={{ backgroundColor: colors.white, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, ...cardShadow }}>
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.heading }}>{sv.name}</Text>
                        <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.body }}>
                          {sv.duration} min · {categories.find((c) => c.id === sv.category)?.label ?? 'Other'}
                        </Text>
                      </View>
                      <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.heading }}>${sv.price}</Text>
                      <Ionicons name="create-outline" size={18} color={colors.body} />
                    </PressableScale>
                  </Animated.View>
                ))}
                <Pressable onPress={() => setEditing({ id: newId(), name: '', duration: 30, price: 0, category: 'haircut' })}
                  style={{ height: 52, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}>
                  <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.primary }}>Add a service</Text>
                </Pressable>
              </>
            )}

            {current === 'Hours' && (
              <>
                <Intro icon="time-outline" text="When are you open? Customers can only book during these hours." />
                <View style={{ backgroundColor: colors.white, borderRadius: 14, ...cardShadow }}>
                  {hours.map((h, i) => (
                    <View key={DAYS[i]} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, minHeight: 56, borderBottomWidth: i < 6 ? 1 : 0, borderColor: colors.input }}>
                      <Text style={{ width: 40, fontFamily: fonts.semibold, fontSize: 14, color: h.open ? colors.heading : colors.body }}>{DAYS[i]}</Text>
                      <Switch value={h.open} onValueChange={(v) => setHours((hs) => hs.map((x, j) => (j === i ? { ...x, open: v } : x)))}
                        trackColor={{ true: colors.primary, false: colors.disabled }} thumbColor={colors.white} {...({ activeThumbColor: colors.white } as object)} />
                      {h.open ? (
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                          <TimeChip label={h.from} onPress={() => setTimePick({ day: i, field: 'from' })} />
                          <Text style={{ color: colors.body }}>–</Text>
                          <TimeChip label={h.to} onPress={() => setTimePick({ day: i, field: 'to' })} />
                        </View>
                      ) : <Text style={{ flex: 1, textAlign: 'right', fontFamily: fonts.regular, fontSize: 14, color: colors.body }}>Closed</Text>}
                    </View>
                  ))}
                </View>
                <Pressable onPress={() => setHours((hs) => hs.map((x) => ({ ...x, from: hs[0].from, to: hs[0].to })))} style={{ alignSelf: 'flex-start' }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.primary }}>Copy Monday's hours to all days</Text>
                </Pressable>

                {/* Review */}
                <View style={{ backgroundColor: colors.white, borderRadius: 16, overflow: 'hidden', ...cardShadow }}>
                  <Image source={coverPhotos[cover]} contentFit="cover" style={{ height: 110 }} />
                  <View style={{ padding: 14, gap: 4 }}>
                    <Text style={{ fontFamily: fonts.bold, fontSize: 17, color: colors.heading }}>{salonName || 'Your salon'}</Text>
                    <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.body }}>{[address, city].filter(Boolean).join(', ')}</Text>
                    <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.body }}>{menu.length} service{menu.length === 1 ? '' : 's'} · {phone}</Text>
                  </View>
                </View>
                <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.body }}>
                  We find your salon on the map from the address you entered. You can change any of this later from your dashboard.
                </Text>
              </>
            )}
          </Animated.View>

          {error && (
            <Animated.View entering={FadeIn} style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(231,76,60,0.08)' }}>
              <Ionicons name="alert-circle" size={20} color={colors.red} />
              <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.red }}>{error}</Text>
            </Animated.View>
          )}
        </ScrollView>

        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24, backgroundColor: '#F7F8FA', borderTopWidth: 1, borderColor: '#EEF0F4' }}>
          <Button
            title={current === 'Account' ? 'Create account & continue' : step === steps.length - 1 ? 'Register my salon' : 'Continue'}
            disabled={!valid[current]} loading={busy} onPress={next} />
        </View>
      </KeyboardAvoidingView>

      <ServiceSheet service={editing} onClose={() => setEditing(null)}
        onSave={(sv) => { setMenu((m) => (m.some((x) => x.id === sv.id) ? m.map((x) => (x.id === sv.id ? sv : x)) : [...m, sv])); setEditing(null); }}
        onDelete={(id) => { setMenu((m) => m.filter((x) => x.id !== id)); setEditing(null); }} />

      <BottomSheet visible={!!timePick} onClose={() => setTimePick(null)} title={timePick ? `${DAYS[timePick.day]} · ${timePick.field === 'from' ? 'Opens' : 'Closes'}` : ''}>
        <ScrollView style={{ maxHeight: 320 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TIMES.map((t) => {
            const on = timePick && hours[timePick.day][timePick.field] === t;
            return (
              <Pressable key={t} onPress={() => { if (timePick) setHours((hs) => hs.map((x, j) => (j === timePick.day ? { ...x, [timePick.field]: t } : x))); setTimePick(null); }}
                style={{ width: '31%', height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.primary : colors.input }}>
                <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: on ? colors.white : colors.heading }}>{t}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>
    </SafeAreaView>
  );
}

const TITLES: Record<string, string> = { Account: 'Create your account', Salon: 'Salon details', Services: 'Services & prices', Hours: 'Opening hours' };

function Intro({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 14, backgroundColor: '#EAF0FF' }}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: '#1A3A99' }}>{text}</Text>
    </View>
  );
}

function TimeChip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ height: 34, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.input, justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.heading }}>{label}</Text>
    </Pressable>
  );
}

function ServiceSheet({ service, onClose, onSave, onDelete }: {
  service: Service | null; onClose: () => void; onSave: (s: Service) => void; onDelete: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Service | null>(null);
  const [price, setPrice] = useState('');
  if (service && draft?.id !== service.id) { setDraft(service); setPrice(service.price ? String(service.price) : ''); }
  if (!service || !draft) return <BottomSheet visible={false} onClose={onClose}><View /></BottomSheet>;
  const ok = draft.name.trim().length > 1 && Number(price) > 0;
  return (
    <BottomSheet visible onClose={onClose} title={service.name ? 'Edit service' : 'New service'}>
      <View style={{ gap: 14 }}>
        <Field label="Service name" icon="cut-outline" placeholder="e.g. Low cut" value={draft.name} onChangeText={(t) => setDraft({ ...draft, name: t })} autoFocus />
        <Field label="Price ($)" icon="cash-outline" placeholder="e.g. 25" value={price} onChangeText={(t) => setPrice(t.replace(/[^\d.]/g, ''))} keyboardType="decimal-pad" />
        <Chips label="Duration" items={DURATIONS.map((d) => ({ id: String(d), label: `${d} min` }))} value={String(draft.duration)} onChange={(v) => setDraft({ ...draft, duration: Number(v) })} />
        <Chips label="Category" items={categories.map((c) => ({ id: c.id, label: c.label }))} value={draft.category} onChange={(v) => setDraft({ ...draft, category: v })} />
        <Button title="Save service" disabled={!ok} onPress={() => onSave({ ...draft, name: draft.name.trim(), price: Number(price) })} />
        {!!service.name && (
          <Pressable onPress={() => onDelete(service.id)} style={{ alignSelf: 'center', padding: 6 }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.red }}>Remove service</Text>
          </Pressable>
        )}
      </View>
    </BottomSheet>
  );
}

function Chips({ label, items, value, onChange }: { label: string; items: { id: string; label: string }[]; value: string; onChange: (v: string) => void }): ReactNode {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.heading }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {items.map((it) => (
          <Pressable key={it.id} onPress={() => onChange(it.id)}
            style={{ height: 36, paddingHorizontal: 12, borderRadius: 18, justifyContent: 'center', backgroundColor: value === it.id ? colors.primary : colors.input }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: value === it.id ? colors.white : colors.heading }}>{it.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Success({ salonName }: { salonName: string }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <Animated.View entering={ZoomIn.springify().damping(10)}
        style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="storefront" size={42} color={colors.primary} />
      </Animated.View>
      <Animated.Text entering={FadeIn.delay(200)} style={{ fontFamily: fonts.bold, fontSize: 26, color: colors.white, textAlign: 'center' }}>
        {salonName} is live!
      </Animated.Text>
      <Animated.Text entering={FadeIn.delay(350)} style={{ fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: '#DCE5FF', textAlign: 'center' }}>
        Customers can now find your salon and book appointments. New bookings appear on your dashboard.
      </Animated.Text>
      <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 16 }}>
        <Button title="Go to my dashboard" variant="outline" onPress={() => router.replace('/barber/dashboard')} />
      </View>
    </SafeAreaView>
  );
}
