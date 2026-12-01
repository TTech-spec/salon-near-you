import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import Animated, { FadeOutLeft, LinearTransition } from 'react-native-reanimated';
import { ConfirmSheet } from '../../components/BottomSheet';
import { enterItem } from '../../components/motion';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SalonPreviewCard } from '../../components/SalonPreviewCard';
import { Empty, s } from '../../components/ui';
import { colors, fonts } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { useSalons } from '../../lib/salons';
import { useFavourites } from '../../lib/db';

/** Figma "Favourites". */
export default function Favourites() {
  const { user } = useAuth();
  const { ids, toggle } = useFavourites(user?.uid);
  const { salons } = useSalons();
  const list = salons.filter((x) => ids.includes(x.id));
  const [removing, setRemoving] = useState<string | null>(null);
  const target = salons.find((x) => x.id === removing);
  return (
    <SafeAreaView edges={['top']} style={s.screen}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading, paddingHorizontal: 16, paddingTop: 16 }}>Favourites</Text>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {list.length === 0 && <Empty icon="heart-outline" text="Tap the heart on a salon to save it here." />}
        {list.map((x, i) => (
          <Animated.View key={x.id} entering={enterItem(i)} exiting={FadeOutLeft.duration(250)} layout={LinearTransition.springify().damping(18)}>
            <SalonPreviewCard salon={x} favourite onToggleFavourite={() => setRemoving(x.id)} />
          </Animated.View>
        ))}
      </ScrollView>
      <ConfirmSheet visible={!!removing} onClose={() => setRemoving(null)} destructive icon="heart-dislike-outline"
        title="Remove from Favourites?" message={`${target?.name ?? 'This salon'} will be removed from your favourites.`}
        confirmLabel="Yes, Remove" onConfirm={async () => { if (removing) await toggle(removing); setRemoving(null); }} />
    </SafeAreaView>
  );
}
