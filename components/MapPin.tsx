import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { colors } from '../constants/theme';

export function MapPin({ active }: { active?: boolean }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center',
        backgroundColor: active ? colors.primary : colors.white, borderWidth: 2, borderColor: colors.primary,
        shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 }}>
        <Ionicons name="cut" size={18} color={active ? colors.white : colors.primary} />
      </View>
      <View style={{ width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, marginTop: -1,
        borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.primary }} />
    </View>
  );
}
