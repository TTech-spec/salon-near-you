import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeOutDown, SlideInDown } from 'react-native-reanimated';
import { FiltersSheet } from '../components/FiltersSheet';
import { OsmMap } from '../components/OsmMap';
import { SalonPreviewCard } from '../components/SalonPreviewCard';
import { AppBar, Input, s } from '../components/ui';
import { colors, radius } from '../constants/theme';
import { useSalons } from '../lib/salons';
import { applyFilters, useFilters } from '../lib/filters';

/** Figma "Map Screen" + "Filters" bottom sheet + salon preview card popup. */
export default function MapScreen() {
  const { filters } = useFilters();
  const { salons } = useSalons();
  const [q, setQ] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(salons, filters).filter((x) => !t || `${x.name} ${x.address}`.toLowerCase().includes(t));
  }, [filters, q, salons]);
  const [selected, setSelected] = useState<string | undefined>(list[0]?.id);
  const salon = list.find((x) => x.id === selected);
  const active = filters.minRating > 0 || filters.categories.length > 0 || filters.sortBy !== 'nearest';

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <AppBar title="Map View" />
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12 }}>
        <Input style={{ flex: 1 }} value={q} onChangeText={setQ} placeholder="Search salons"
          icon={<Image source={require('../assets/figma/ic-search.png')} style={{ width: 20, height: 20 }} />} />
        <Pressable onPress={() => setShowFilters(true)} accessibilityLabel="Filters"
          style={{ width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
            backgroundColor: active ? colors.primary : colors.input }}>
          <Ionicons name="options-outline" size={22} color={active ? colors.white : colors.heading} />
        </Pressable>
      </View>
      <View style={{ flex: 1 }}>
        <OsmMap markers={list.map((x) => ({ id: x.id, lat: x.lat, lng: x.lng, label: x.name }))} selected={selected} onSelect={setSelected} />
        {salon && (
          <Animated.View key={salon.id} entering={SlideInDown.springify().damping(18)} exiting={FadeOutDown.duration(150)}
            style={{ position: 'absolute', left: 16, right: 16, bottom: 37 }}>
            <SalonPreviewCard salon={salon} />
          </Animated.View>
        )}
      </View>
      <FiltersSheet visible={showFilters} onClose={() => setShowFilters(false)} />
    </SafeAreaView>
  );
}
