import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { enterItem, Pop } from '../../components/motion';
import { openDirections } from '../../components/osm';
import { OsmMap } from '../../components/OsmMap';
import { AppBar, Button, Card, H, Rating, s } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { useBooking } from '../../lib/booking';
import { menuOf } from '../../lib/data';
import { useSalons } from '../../lib/salons';
import { useFavourites } from '../../lib/db';

/** Figma "Salon Details Screen" (service selection). */
export default function SalonDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getSalon } = useSalons();
  const salon = getSalon(id);
  const services = menuOf(salon);
  const { user } = useAuth();
  const fav = useFavourites(user?.uid);
  const { draft, update } = useBooking();

  useEffect(() => { if (draft.salonId !== id) update({ salonId: id, serviceIds: [], stylistId: undefined, date: undefined, time: undefined }); }, [id]);

  if (!salon) return <SafeAreaView style={s.screen}><AppBar title="Not found" /></SafeAreaView>;
  const isFav = fav.ids.includes(salon.id);
  const toggleSvc = (sid: string) => update({
    serviceIds: draft.serviceIds.includes(sid) ? draft.serviceIds.filter((x) => x !== sid) : [...draft.serviceIds, sid],
  });

  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="" right={
        <Pressable hitSlop={10} onPress={() => fav.toggle(salon.id)} accessibilityLabel="Toggle favourite">
          <Pop trigger={isFav}><Ionicons name={isFav ? 'heart' : 'heart-outline'} size={24} color={isFav ? colors.favRed : colors.heading} /></Pop>
        </Pressable>
      } />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 24, gap: 16, paddingBottom: 100 }}>
        <Animated.View entering={FadeIn.duration(400)}>
          <Image source={salon.image} contentFit="cover" style={{ height: 180, borderRadius: radius.md }} />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={{ gap: 8 }}>
          <Text style={{ fontFamily: fonts.bold, fontSize: 20, color: colors.heading }}>{salon.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Image source={require('../../assets/figma/ic-pin.png')} style={{ width: 19, height: 19 }} />
            <Text style={s.body}>{salon.address}{salon.distance ? ` · ${salon.distance}` : ''}</Text>
          </View>
          {salon.reviews > 0 ? <Rating rating={salon.rating} reviews={salon.reviews} /> : <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.primary }}>New on SalonMate</Text>}
          <Text style={[s.body, { lineHeight: 21 }]}>{salon.about}</Text>
          <Text style={[s.body, { color: colors.heading }]}>{salon.hours}</Text>
        </Animated.View>
        <H style={{ marginTop: 8 }}>Location</H>
        <Animated.View entering={enterItem(1)} style={{ height: 160, borderRadius: radius.md, overflow: 'hidden' }}>
          <OsmMap markers={[{ id: salon.id, lat: salon.lat, lng: salon.lng }]} selected={salon.id} interactive={false} />
        </Animated.View>
        <Pressable onPress={() => openDirections(salon.lat, salon.lng)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
          <Ionicons name="navigate-outline" size={18} color={colors.primary} />
          <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.primary }}>Get directions</Text>
        </Pressable>
        <H style={{ marginTop: 8 }}>Select Services</H>
        {services.map((sv, i) => {
          const on = draft.serviceIds.includes(sv.id);
          return (
            <Animated.View key={sv.id} entering={enterItem(i + 2)}>
            <Card onPress={() => toggleSvc(sv.id)} style={on && { borderWidth: 1, borderColor: colors.primary }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.heading }}>{sv.name}</Text>
                  <Text style={s.body}>{sv.duration} min</Text>
                </View>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: colors.heading }}>${sv.price}</Text>
                {on ? (
                  <Animated.View key="on" entering={ZoomIn.springify().damping(12)}><Ionicons name="checkmark-circle" size={24} color={colors.primary} /></Animated.View>
                ) : <Ionicons name="ellipse-outline" size={24} color={colors.disabled} />}
              </View>
            </Card>
            </Animated.View>
          );
        })}
      </ScrollView>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 37 }}>
        <Button title="Continue" disabled={!draft.serviceIds.length} onPress={() => router.push('/stylist')} />
      </View>
    </SafeAreaView>
  );
}
