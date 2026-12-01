import { Linking } from 'react-native';

export type MapMarker = { id: string; lat: number; lng: number; label?: string };
export type OsmMapProps = {
  markers: MapMarker[];
  selected?: string;
  onSelect?: (id: string) => void;
  /** false = static preview (no panning/zooming), e.g. on the salon details page */
  interactive?: boolean;
};

/** Public OpenStreetMap tile server. Fine for development and small apps; see
 * https://operations.osmfoundation.org/policies/tiles/ before heavy production use. */
export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const OSM_ATTRIBUTION = '© OpenStreetMap contributors';

export function openDirections(lat: number, lng: number) {
  Linking.openURL(`https://www.openstreetmap.org/directions?to=${lat}%2C${lng}#map=16/${lat}/${lng}`);
}
export function openOsmCopyright() {
  Linking.openURL('https://www.openstreetmap.org/copyright');
}
