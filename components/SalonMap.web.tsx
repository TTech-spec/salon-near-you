import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { colors } from '../constants/theme';
import type { Salon } from '../lib/data';

/** Web fallback: react-native-maps has no web support, so pins are plotted on a plain grid. */
export function SalonMap({ salons, selected, onSelect }: { salons: Salon[]; selected?: string; onSelect: (id: string) => void }) {
  const lats = salons.map((s) => s.lat), lngs = salons.map((s) => s.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const pct = (v: number, a: number, b: number) => (b === a ? 50 : 15 + ((v - a) / (b - a)) * 70);
  return (
    <View style={{ flex: 1, backgroundColor: '#E8EEF7' }}>
      {salons.map((s) => (
        <Pressable key={s.id} onPress={() => onSelect(s.id)}
          style={{ position: 'absolute', left: `${pct(s.lng, minLng, maxLng)}%`, top: `${100 - pct(s.lat, minLat, maxLat)}%`,
            width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
            backgroundColor: s.id === selected ? colors.primary : colors.white, borderWidth: 2, borderColor: colors.primary }}>
          <Ionicons name="cut" size={18} color={s.id === selected ? colors.white : colors.primary} />
        </Pressable>
      ))}
    </View>
  );
}
