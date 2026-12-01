import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { enterItem } from '../components/motion';
import { AppBar, Button, Card, s } from '../components/ui';
import { colors, fonts, radius } from '../constants/theme';
import { useBooking } from '../lib/booking';
import { stylists } from '../lib/data';

type Option = { id: string; title: string; subtitle: string; image?: any; icon?: any; topRated?: boolean };
const options: Option[] = [
  { id: 'any', title: 'Any Stylist', subtitle: 'Next available stylist', icon: require('../assets/figma/ic-any-stylist.png') },
  { id: 'multiple', title: 'Multiple Stylists', subtitle: 'Choose per service', icon: require('../assets/figma/ic-multi-stylist.png') },
  ...stylists.map((x) => ({ id: x.id, title: x.name, subtitle: x.role, image: x.image, topRated: x.topRated })),
];

/** Figma "Stylist Select Screen" (node 1:962) + "Selected" state. */
export default function StylistSelect() {
  const { draft, update } = useBooking();
  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="Choose your stylist" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 24, gap: 16, paddingBottom: 120 }}>
        {options.map((o, i) => {
          const on = draft.stylistId === o.id;
          return (
            <Animated.View key={o.id} entering={enterItem(i)}>
            <Card onPress={() => update({ stylistId: o.id })}
              style={{ borderWidth: 1, borderColor: on ? colors.primary : 'transparent' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                {o.image ? (
                  <Image source={o.image} contentFit="cover" style={{ width: 56, height: 56, borderRadius: radius.md }} />
                ) : (
                  <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
                    <Image source={o.icon} style={{ width: 24, height: 24 }} />
                  </View>
                )}
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 16, color: colors.heading }}>{o.title}</Text>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.body }}>{o.subtitle}</Text>
                </View>
                {o.topRated && (
                  <View style={{ backgroundColor: colors.badge, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Image source={require('../assets/figma/ic-medal.svg')} style={{ width: 20, height: 20 }} />
                    <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: '#333' }}>Top Rated</Text>
                  </View>
                )}
              </View>
            </Card>
            </Animated.View>
          );
        })}
      </ScrollView>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 37 }}>
        <Button title="Select & Continue" disabled={!draft.stylistId} onPress={() => router.push('/datetime')} />
      </View>
    </SafeAreaView>
  );
}
