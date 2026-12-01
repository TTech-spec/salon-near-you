import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import { View } from 'react-native';
import { colors } from '../constants/theme';
import type { Salon } from '../lib/data';

/** Native map (Apple Maps on iOS, Google Maps on Android). */
export function SalonMap({ salons, selected, onSelect }: { salons: Salon[]; selected?: string; onSelect: (id: string) => void }) {
  const first = salons[0];
  return (
    <MapView style={{ flex: 1 }} showsUserLocation
      initialRegion={{ latitude: first?.lat ?? 33.8536, longitude: first?.lng ?? -118.134, latitudeDelta: 0.15, longitudeDelta: 0.15 }}>
      {salons.map((s) => (
        <Marker key={s.id} coordinate={{ latitude: s.lat, longitude: s.lng }} onPress={() => onSelect(s.id)} title={s.name}>
          <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
            backgroundColor: s.id === selected ? colors.primary : colors.white, borderWidth: 2, borderColor: colors.primary }}>
            <Ionicons name="cut" size={18} color={s.id === selected ? colors.white : colors.primary} />
          </View>
        </Marker>
      ))}
    </MapView>
  );
}
