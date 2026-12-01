import { Pressable, Text } from 'react-native';
import { fonts } from '../constants/theme';
import { OSM_ATTRIBUTION, openOsmCopyright } from './osm';

/** Required credit for OpenStreetMap data. */
export function OsmAttribution() {
  return (
    <Pressable onPress={openOsmCopyright} style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.85)',
      paddingHorizontal: 6, paddingVertical: 2, borderTopLeftRadius: 6 }}>
      <Text style={{ fontFamily: fonts.regular, fontSize: 10, color: '#333' }}>{OSM_ATTRIBUTION}</Text>
    </Pressable>
  );
}
