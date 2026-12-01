import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { enterItem, PressableScale } from '../../components/motion';
import { SalonPreviewCard } from '../../components/SalonPreviewCard';
import { H, Input, s } from '../../components/ui';
import { cardShadow, colors, fonts, radius } from '../../constants/theme';
import { categories } from '../../lib/data';
import { useSalons } from '../../lib/salons';
import { useLocation } from '../../lib/location';

/** Figma "Home Screen" (node 1:829). */
export default function Home() {
  const { current } = useLocation();
  const { salons } = useSalons();
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return salons
      .filter((x) => !category || x.services.includes(category))
      .filter((x) => !q || `${x.name} ${x.address}`.toLowerCase().includes(q));
  }, [search, category, salons]);

  return (
    <SafeAreaView edges={['top']} style={s.screen}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* Location + notification */}
        <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.push('/search-location')} accessibilityLabel="Change location" style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Image source={require('../../assets/figma/ic-location.png')} style={{ width: 24, height: 24 }} />
              <View style={{ gap: 4 }}>
                <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.body }}>Location</Text>
                <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.heading }}>{current ?? 'Set your location'}</Text>
              </View>
            </View>
            <Image source={require('../../assets/figma/ic-chevron-down.png')} style={{ width: 24, height: 24, opacity: 0.4 }} />
          </Pressable>
          <Pressable accessibilityLabel="Notifications"
            style={{ width: 44, height: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Image source={require('../../assets/figma/ic-bell.svg')} style={{ width: 24, height: 24 }} />
            <View style={{ position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red }} />
          </Pressable>
        </View>

        <View style={{ marginTop: 32, gap: 24 }}>
          <Input value={search} onChangeText={setSearch} placeholder="Search salons by name or area"
            icon={<Image source={require('../../assets/figma/ic-search.png')} style={{ width: 20, height: 20 }} />} />

          {/* Promo banner */}
          <Animated.View entering={enterItem(1)} style={{ height: 150, borderRadius: radius.md, overflow: 'hidden' }}>
            <Image source={require('../../assets/figma/promo.png')} contentFit="cover" style={{ position: 'absolute', inset: 0 } as any} />
            <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.2)' } as any} />
            <View style={{ position: 'absolute', left: -182, top: -177, width: 354, height: 354, borderRadius: 177, backgroundColor: 'rgba(35,90,255,0.75)' }} />
            <View style={{ position: 'absolute', left: 15, top: 15, width: 191, gap: 2 }}>
              <Text style={{ fontFamily: fonts.extrabold, fontSize: 16, color: colors.white }}>Morning Special!</Text>
              <Text style={{ fontFamily: fonts.extrabold, fontSize: 28, color: colors.white }}>Get 20% Off</Text>
              <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.white }}>on All Haircuts Between 9-10 AM.</Text>
            </View>
            <Pressable onPress={() => router.push(`/salon/${salons[0].id}`)}
              style={{ position: 'absolute', left: 15, top: 99, height: 32, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.white, justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.heading }}>Book Now</Text>
            </Pressable>
          </Animated.View>
        </View>

        {/* Services */}
        <H style={{ marginTop: 32 }}>Services</H>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 24, marginHorizontal: -16 }}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 8 }}>
          {categories.map((c) => {
            const on = c.id === category;
            return (
              <PressableScale key={c.id} scaleTo={0.94} onPress={() => setCategory(on ? null : c.id)}
                style={{ height: 40, paddingHorizontal: 10, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8,
                  backgroundColor: on ? colors.primary : colors.white, ...cardShadow }}>
                <Image source={c.icon} style={{ width: 18, height: 18 }} tintColor={on ? colors.white : colors.placeholder} />
                <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: on ? colors.white : colors.placeholder }}>{c.label}</Text>
              </PressableScale>
            );
          })}
        </ScrollView>

        {/* Nearby salons */}
        <View style={{ marginTop: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H>Nearby Salons</H>
          <Pressable onPress={() => router.push('/map')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Image source={require('../../assets/figma/ic-map.png')} style={{ width: 16, height: 16 }} />
            <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.primary }}>View on Map</Text>
          </Pressable>
        </View>
        <View style={{ gap: 16, marginTop: 24 }}>
          {list.map((x, i) => (
            <Animated.View key={x.id} entering={enterItem(i + 2)} layout={LinearTransition.springify().damping(18)}>
              <SalonPreviewCard salon={x} />
            </Animated.View>
          ))}
          {list.length === 0 && <Animated.Text entering={FadeIn} style={[s.body, { textAlign: 'center' }]}>No salons match your search.</Animated.Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
