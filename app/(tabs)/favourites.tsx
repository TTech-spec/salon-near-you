import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SalonPreviewCard } from '../../components/SalonPreviewCard';
import { Empty, s } from '../../components/ui';
import { colors, fonts } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { salons } from '../../lib/data';
import { useFavourites } from '../../lib/db';

/** Figma "Favourites". */
export default function Favourites() {
  const { user } = useAuth();
  const { ids, toggle } = useFavourites(user?.uid);
  const list = salons.filter((x) => ids.includes(x.id));
  return (
    <SafeAreaView edges={['top']} style={s.screen}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading, paddingHorizontal: 16, paddingTop: 16 }}>Favourites</Text>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {list.length === 0 && <Empty icon="heart-outline" text="Tap the heart on a salon to save it here." />}
        {list.map((x) => <SalonPreviewCard key={x.id} salon={x} favourite onToggleFavourite={() => toggle(x.id)} />)}
      </ScrollView>
    </SafeAreaView>
  );
}
