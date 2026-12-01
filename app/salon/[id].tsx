import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookingBar, money } from '../../components/booking';
import { enterItem, Pop, PressableScale } from '../../components/motion';
import { openDirections } from '../../components/osm';
import { OsmMap } from '../../components/OsmMap';
import { AppBar, s } from '../../components/ui';
import { cardShadow, colors, fonts, radius } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { useBooking } from '../../lib/booking';
import { categories, menuOf } from '../../lib/data';
import { useFavourites } from '../../lib/db';
import { useSalons } from '../../lib/salons';

/** Booking step 1 (redesign): photo header, floating info card, category chips, service list, dark booking bar. */
export default function SalonDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { getSalon } = useSalons();
  const salon = getSalon(id);
  const menu = menuOf(salon);
  const { user } = useAuth();
  const fav = useFavourites(user?.uid);
  const { draft, update } = useBooking();
  const [cat, setCat] = useState<string | null>(null);

  useEffect(() => { if (draft.salonId !== id) update({ salonId: id, serviceIds: [], stylistId: undefined, date: undefined, time: undefined }); }, [id]);

  if (!salon) return <SafeAreaView style={s.screen}><AppBar title="Salon not found" /></SafeAreaView>;
  const isFav = fav.ids.includes(salon.id);
  const toggleSvc = (sid: string) => update({
    serviceIds: draft.serviceIds.includes(sid) ? draft.serviceIds.filter((x) => x !== sid) : [...draft.serviceIds, sid],
  });
  const chosen = menu.filter((m) => draft.serviceIds.includes(m.id));
  const total = chosen.reduce((a, m) => a + m.price, 0);
  const mins = chosen.reduce((a, m) => a + m.duration, 0);
  const salonCats = categories.filter((c) => menu.some((m) => m.category === c.id));
  const shown = menu.filter((m) => !cat || m.category === cat);

  return (
    <View style={{ flex: 1, backgroundColor: '#F7F8FA' }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        {/* Photo header */}
        <Animated.View entering={FadeIn.duration(400)} style={{ height: 260 }}>
          <Image source={salon.image} contentFit="cover" style={{ flex: 1 }} />
          <View style={{ position: 'absolute', left: 16, right: 16, top: insets.top + 8, flexDirection: 'row', justifyContent: 'space-between' }}>
            <RoundButton label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}>
              <Ionicons name="chevron-back" size={20} color={colors.heading} />
            </RoundButton>
            <RoundButton label={isFav ? 'Remove from favourites' : 'Add to favourites'} onPress={() => fav.toggle(salon.id)}>
              <Pop trigger={isFav}><Ionicons name={isFav ? 'heart' : 'heart-outline'} size={20} color={isFav ? '#E5484D' : colors.heading} /></Pop>
            </RoundButton>
          </View>
        </Animated.View>

        {/* Floating info card */}
        <Animated.View entering={FadeInDown.delay(120).springify().damping(18)}
          style={{ marginTop: -44, marginHorizontal: 16, backgroundColor: colors.white, borderRadius: 20, padding: 18, gap: 10,
            shadowColor: '#0B0C15', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <Text style={{ flex: 1, fontFamily: fonts.bold, fontSize: 22, color: colors.heading }}>{salon.name}</Text>
            {salon.reviews === 0 && (
              <View style={{ backgroundColor: '#EAF0FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 }}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: '#1A47D6' }}>New</Text>
              </View>
            )}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {salon.reviews > 0 && (
              <Meta icon="star" iconColor="#FFC53D"><Text style={{ fontFamily: fonts.semibold, color: colors.heading }}>{salon.rating}</Text> ({salon.reviews})</Meta>
            )}
            {!!salon.distance && <Meta icon="navigate-outline">{salon.distance} away</Meta>}
            <Meta icon="time-outline">{salon.hours}</Meta>
          </View>
          <Text style={{ fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: '#5B6170' }}>{salon.about}</Text>
        </Animated.View>

        {/* Services */}
        <View style={{ paddingHorizontal: 16, marginTop: 24, gap: 14 }}>
          <Text style={{ fontFamily: fonts.bold, fontSize: 18, color: colors.heading }}>Choose services</Text>
          {salonCats.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -16 }}>
              <View style={{ width: 8 }} />
              {[{ id: null as string | null, label: 'All' }, ...salonCats.map((c) => ({ id: c.id as string | null, label: c.label }))].map((c) => {
                const on = cat === c.id;
                return (
                  <PressableScale key={c.label} scaleTo={0.94} onPress={() => setCat(c.id)} accessibilityState={{ selected: on }}
                    style={{ height: 38, paddingHorizontal: 16, borderRadius: 19, justifyContent: 'center',
                      backgroundColor: on ? colors.heading : colors.white, borderWidth: on ? 0 : 1.5, borderColor: '#E3E6EE' }}>
                    <Text style={{ fontFamily: on ? fonts.semibold : fonts.medium, fontSize: 13, color: on ? colors.white : colors.heading }}>{c.label}</Text>
                  </PressableScale>
                );
              })}
              <View style={{ width: 8 }} />
            </ScrollView>
          )}
          {shown.map((sv, i) => {
            const on = draft.serviceIds.includes(sv.id);
            return (
              <Animated.View key={sv.id} entering={enterItem(i)} layout={LinearTransition.springify().damping(18)}>
                <PressableScale scaleTo={0.98} onPress={() => toggleSvc(sv.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                  style={{ backgroundColor: colors.white, borderRadius: 16, borderWidth: 1.5, borderColor: on ? colors.primary : '#EEF0F4',
                    paddingVertical: 14, paddingLeft: 16, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.heading }}>{sv.name}</Text>
                    <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: '#5B6170' }}>{sv.duration} min</Text>
                  </View>
                  <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.heading }}>${sv.price}</Text>
                  {on ? (
                    <Animated.View key="on" entering={ZoomIn.springify().damping(12)}
                      style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="checkmark" size={18} color={colors.white} />
                    </Animated.View>
                  ) : (
                    <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: '#E3E6EE', alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="add" size={18} color={colors.primary} />
                    </View>
                  )}
                </PressableScale>
              </Animated.View>
            );
          })}
        </View>

        {/* Location */}
        <View style={{ paddingHorizontal: 16, marginTop: 28, gap: 12 }}>
          <Text style={{ fontFamily: fonts.bold, fontSize: 18, color: colors.heading }}>Location</Text>
          <View style={{ backgroundColor: colors.white, borderRadius: 16, overflow: 'hidden', ...cardShadow }}>
            <View style={{ height: 150 }}>
              <OsmMap markers={[{ id: salon.id, lat: salon.lat, lng: salon.lng }]} selected={salon.id} interactive={false} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 }}>
              <Ionicons name="location-outline" size={20} color={colors.primary} />
              <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.heading }}>{salon.address}</Text>
              <Pressable onPress={() => openDirections(salon.lat, salon.lng)} hitSlop={8}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.primary }}>Directions</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {chosen.length > 0 ? (
        <BookingBar
          caption={`${chosen.length} service${chosen.length > 1 ? 's' : ''} · ${mins} min`}
          amount={money(total)} action="Continue" onPress={() => router.push('/datetime')} />
      ) : (
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: 28, backgroundColor: colors.white, borderRadius: radius.md,
          padding: 14, alignItems: 'center', ...cardShadow }}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: '#5B6170' }}>Tap a service to start your booking</Text>
        </View>
      )}
    </View>
  );
}

function RoundButton({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <PressableScale accessibilityLabel={label} onPress={onPress} scaleTo={0.9}
      style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </PressableScale>
  );
}

function Meta({ icon, iconColor = '#5B6170', children }: { icon: keyof typeof Ionicons.glyphMap; iconColor?: string; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name={icon} size={15} color={iconColor} />
      <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: '#5B6170' }}>{children}</Text>
    </View>
  );
}
