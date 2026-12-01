import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { colors, fonts, radius } from '../constants/theme';
import type { Salon } from '../lib/data';
import { Pop } from './motion';
import { Card, Rating } from './ui';

/** Figma "Salon Preview Card" (node 1:1270). */
export function SalonPreviewCard({ salon, favourite, onToggleFavourite }: {
  salon: Salon; favourite?: boolean; onToggleFavourite?: () => void;
}) {
  return (
    <Card onPress={() => router.push(`/salon/${salon.id}`)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Image source={salon.image} contentFit="cover" style={{ width: 90, height: 90, borderRadius: radius.md }} />
        <View style={{ flex: 1, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.heading }}>{salon.name}</Text>
            {onToggleFavourite ? (
              <Pressable hitSlop={10} onPress={onToggleFavourite} accessibilityLabel="Toggle favourite">
                <Pop trigger={favourite}><Ionicons name={favourite ? 'heart' : 'heart-outline'} size={20} color={favourite ? colors.favRed : colors.body} /></Pop>
              </Pressable>
            ) : (
              salon.distance ? <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.body }}>{salon.distance}</Text> : null
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Image source={require('../assets/figma/ic-pin.png')} style={{ width: 19, height: 19 }} />
            <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.body }}>{salon.address}</Text>
          </View>
          {salon.reviews > 0 ? <Rating rating={salon.rating} reviews={salon.reviews} />
            : <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.primary }}>New on SalonMate</Text>}
        </View>
      </View>
    </Card>
  );
}
