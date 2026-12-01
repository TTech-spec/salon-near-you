import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Linking, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet, ConfirmSheet } from '../../components/BottomSheet';
import { Field } from '../../components/Field';
import { enterItem, PressableScale } from '../../components/motion';
import { Button } from '../../components/ui';
import { cardShadow, colors, fonts, radius } from '../../constants/theme';
import { authErrorMessage, useAuth } from '../../lib/auth';
import { useBookings, useFavourites } from '../../lib/db';
import { useLocation } from '../../lib/location';
import { useMySalon } from '../../lib/salons';

const initials = (name: string) => name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('') || '?';

export default function Profile() {
  const { user, signOut, updateName, resendVerification, resetPassword } = useAuth();
  const bookings = useBookings(user?.uid);
  const { ids: favIds } = useFavourites(user?.uid);
  const { current } = useLocation();
  const { salon: mySalon } = useMySalon(user?.uid);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const [notify, setNotify] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Guest';
  const upcoming = bookings.filter((b) => b.status === 'upcoming').length;
  const completed = bookings.filter((b) => b.status === 'completed').length;

  const flash = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  async function saveName() {
    setSaving(true);
    try { await updateName(name); setEditing(false); flash('Profile updated'); }
    catch (e) { flash(authErrorMessage(e)); }
    finally { setSaving(false); }
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F7F8FA' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 20 }} showsVerticalScrollIndicator={false}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading }}>Profile</Text>

        {/* Header card */}
        <Animated.View entering={enterItem(0)}>
          <LinearGradient colors={[colors.primary, '#4B7BFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={{ borderRadius: 16, padding: 20, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', right: -40, top: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.08)' }} />
            <View style={{ position: 'absolute', right: 30, bottom: -60, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.06)' }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: colors.primary }}>{initials(displayName)}</Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: 20, color: colors.white }}>{displayName}</Text>
                <Text numberOfLines={1} style={{ fontFamily: fonts.regular, fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>{user?.email}</Text>
              </View>
              <Pressable onPress={() => { setName(user?.displayName ?? ''); setEditing(true); }} accessibilityLabel="Edit profile"
                style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="pencil" size={16} color={colors.white} />
              </Pressable>
            </View>
            {user && (
              user.emailVerified ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, alignSelf: 'flex-start',
                  backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 }}>
                  <Ionicons name="checkmark-circle" size={14} color={colors.white} />
                  <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.white }}>Verified email</Text>
                </View>
              ) : (
                <Pressable onPress={async () => { try { await resendVerification(); flash('Verification email sent'); } catch (e) { flash(authErrorMessage(e)); } }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, alignSelf: 'flex-start',
                    backgroundColor: colors.white, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 }}>
                  <Ionicons name="mail-unread-outline" size={14} color={colors.primary} />
                  <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.primary }}>Verify your email</Text>
                </Pressable>
              )
            )}
          </LinearGradient>
        </Animated.View>

        {/* Stats */}
        <Animated.View entering={enterItem(1)} style={{ flexDirection: 'row', gap: 12 }}>
          <Stat value={upcoming} label="Upcoming" icon="calendar-outline" onPress={() => router.push('/bookings')} />
          <Stat value={completed} label="Completed" icon="checkmark-done-outline" onPress={() => router.push('/bookings')} />
          <Stat value={favIds.length} label="Favourites" icon="heart-outline" onPress={() => router.push('/favourites')} />
        </Animated.View>

        {/* Salon owner entry */}
        <Animated.View entering={enterItem(2)}>
          <PressableScale onPress={() => router.push(mySalon ? '/barber/dashboard' : '/barber/register')}
            style={{ backgroundColor: colors.heading, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="storefront-outline" size={22} color={colors.white} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>{mySalon ? 'My salon dashboard' : 'Register your salon'}</Text>
              <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: '#A9AEBB' }}>
                {mySalon ? `${mySalon.name} · manage bookings` : 'Barbers & salon owners: get booked on SalonMate'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#A9AEBB" />
          </PressableScale>
        </Animated.View>

        <Section title="Account" index={2}>
          <Row icon="person-outline" label="Edit profile" onPress={() => { setName(user?.displayName ?? ''); setEditing(true); }} />
          <Row icon="lock-closed-outline" label="Change password" onPress={async () => {
            if (!user?.email) return;
            try { await resetPassword(user.email); flash(`Reset link sent to ${user.email}`); } catch (e) { flash(authErrorMessage(e)); }
          }} />
          <Row icon="location-outline" label="Saved location" value={current ?? 'Not set'} onPress={() => router.push('/search-location')} last />
        </Section>

        <Section title="Preferences" index={3}>
          <Row icon="notifications-outline" label="Booking reminders"
            right={<Switch value={notify} onValueChange={setNotify} trackColor={{ true: colors.primary, false: colors.disabled }} thumbColor={colors.white} {...({ activeThumbColor: colors.white } as object)} />} />
          <Row icon="card-outline" label="Payment methods" value="Card, Salon" onPress={() => flash('Saved cards are coming soon')} last />
        </Section>

        <Section title="Support" index={4}>
          <Row icon="help-circle-outline" label="Help & support" onPress={() => Linking.openURL('mailto:support@salonmate.app')} />
          <Row icon="document-text-outline" label="Terms & privacy" onPress={() => flash('Terms page coming soon')} />
          <Row icon="information-circle-outline" label="App version" value={Constants.expoConfig?.version ?? '1.0.0'} last />
        </Section>

        <Animated.View entering={enterItem(5)}>
          <PressableScale onPress={() => setConfirmOut(true)}
            style={{ height: 52, borderRadius: radius.md, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center',
              justifyContent: 'center', gap: 8, ...cardShadow }}>
            <Ionicons name="log-out-outline" size={20} color={colors.red} />
            <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: colors.red }}>Sign out</Text>
          </PressableScale>
        </Animated.View>
      </ScrollView>

      {toast && (
        <Animated.View entering={FadeIn} style={{ position: 'absolute', left: 16, right: 16, bottom: 16, backgroundColor: colors.heading,
          borderRadius: radius.md, padding: 14 }}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.white, textAlign: 'center' }}>{toast}</Text>
        </Animated.View>
      )}

      <BottomSheet visible={editing} onClose={() => setEditing(false)} title="Edit profile">
        <View style={{ gap: 16 }}>
          <Field label="Full name" icon="person-outline" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" autoFocus />
          <Field label="Email address" icon="mail-outline" value={user?.email ?? ''} editable={false} />
          <Button title="Save changes" disabled={name.trim().length < 2} loading={saving} onPress={saveName} />
        </View>
      </BottomSheet>

      <ConfirmSheet visible={confirmOut} onClose={() => setConfirmOut(false)} destructive icon="log-out-outline"
        title="Sign out?" message="You'll need to sign in again to see your bookings." confirmLabel="Sign out"
        onConfirm={async () => { setConfirmOut(false); await signOut(); router.replace('/sign-in'); }} />
    </SafeAreaView>
  );
}

function Stat({ value, label, icon, onPress }: { value: number; label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} style={{ flex: 1, backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 6, ...cardShadow }}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: colors.heading }}>{value}</Text>
      <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.body }}>{label}</Text>
    </PressableScale>
  );
}

function Section({ title, children, index }: { title: string; children: ReactNode; index: number }) {
  return (
    <Animated.View entering={enterItem(index)} style={{ gap: 8 }}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.body, textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 4 }}>{title}</Text>
      <View style={{ backgroundColor: colors.white, borderRadius: 14, ...cardShadow }}>{children}</View>
    </Animated.View>
  );
}

function Row({ icon, label, value, onPress, right, last }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; value?: string; onPress?: () => void; right?: ReactNode; last?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12,
      paddingHorizontal: 14, minHeight: 56, backgroundColor: pressed ? colors.input : 'transparent',
      borderBottomWidth: last ? 0 : 1, borderColor: colors.input })}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(35,90,255,0.08)', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.heading }}>{label}</Text>
      {value && <Text numberOfLines={1} style={{ maxWidth: 120, fontFamily: fonts.regular, fontSize: 13, color: colors.body }}>{value}</Text>}
      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color={colors.disabled} />)}
    </Pressable>
  );
}
