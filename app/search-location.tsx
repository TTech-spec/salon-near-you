import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { enterItem } from '../components/motion';
import { AppBar, Input, s } from '../components/ui';
import { colors, fonts } from '../constants/theme';
import { popularLocations } from '../lib/data';
import { useLocation } from '../lib/location';

/** Figma "Search Location Screen" and its "First Time User" empty state. */
export default function SearchLocation() {
  const { recent, choose, clearRecent } = useLocation();
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? popularLocations.filter((x) => x.toLowerCase().includes(t)) : [];
  }, [q]);
  const pick = (loc: string) => { choose(loc); router.back(); };

  const list = q ? results : recent;
  return (
    <SafeAreaView style={s.screen}>
      <AppBar title="Search Location" />
      <View style={{ paddingHorizontal: 16, paddingTop: 24, flex: 1 }}>
        <Input autoFocus value={q} onChangeText={setQ} placeholder="Enter address or city name" returnKeyType="search"
          onSubmitEditing={() => q.trim() && pick(results[0] ?? q.trim())}
          icon={<Image source={require('../assets/figma/ic-search.png')} style={{ width: 20, height: 20 }} />} />

        {!q && recent.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', paddingTop: 200 }}>
            <Text style={[s.body, { textAlign: 'center', width: 224, lineHeight: 21 }]}>Start by entering your location or city name above.</Text>
          </View>
        ) : (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 8 }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading }}>{q ? 'Results' : 'Recent Locations'}</Text>
              {!q && <Pressable onPress={clearRecent} hitSlop={8}><Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.primary }}>Clear</Text></Pressable>}
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, paddingVertical: 8 }}>
              {list.map((loc, i) => (
                <Animated.View key={loc} entering={enterItem(i)}>
                <Pressable onPress={() => pick(loc)} style={{ height: 40, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Image source={require('../assets/figma/ic-pin.png')} style={{ width: 20, height: 20 }} />
                  <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.heading }}>{loc}</Text>
                </Pressable>
                </Animated.View>
              ))}
              {q && results.length === 0 && (
                <Pressable onPress={() => pick(q.trim())} style={{ height: 40, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.primary }}>Use “{q.trim()}”</Text>
                </Pressable>
              )}
            </ScrollView>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
