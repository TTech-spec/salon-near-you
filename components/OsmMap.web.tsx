import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, LayoutChangeEvent, Pressable, View } from 'react-native';
import { colors } from '../constants/theme';
import { MapPin } from './MapPin';
import { OsmAttribution } from './OsmAttribution';
import { OsmMapProps } from './osm';

const T = 256;
// Web Mercator: lat/lng -> world pixel at zoom z
const px = (lng: number, z: number) => ((lng + 180) / 360) * T * 2 ** z;
const py = (lat: number, z: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * T * 2 ** z;
};

/** Web: react-native-maps has no web build, so draw OpenStreetMap tiles directly. Supports zoom buttons and click-to-pan. */
export function OsmMap({ markers, selected, onSelect, interactive = true }: OsmMapProps) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [zoomDelta, setZoomDelta] = useState(0);

  const view = useMemo(() => {
    if (!markers.length || !size.w) return null;
    const lats = markers.map((m) => m.lat), lngs = markers.map((m) => m.lng);
    const c = { lat: (Math.min(...lats) + Math.max(...lats)) / 2, lng: (Math.min(...lngs) + Math.max(...lngs)) / 2 };
    // largest zoom where all markers fit with padding
    let z = 15;
    if (markers.length > 1) {
      for (z = 17; z > 2; z--) {
        const w = px(Math.max(...lngs), z) - px(Math.min(...lngs), z);
        const h = py(Math.min(...lats), z) - py(Math.max(...lats), z);
        if (w < size.w - 120 && h < size.h - 260) break;
      }
    }
    z = Math.max(3, Math.min(18, z + zoomDelta));
    return { z, cx: px(c.lng, z), cy: py(c.lat, z) };
  }, [markers.map((m) => m.id).join(), size.w, size.h, zoomDelta]);

  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const tiles: { key: string; x: number; y: number; url: string }[] = [];
  if (view) {
    const left = view.cx - size.w / 2, top = view.cy - size.h / 2, n = 2 ** view.z;
    for (let tx = Math.floor(left / T); tx <= Math.floor((left + size.w) / T); tx++)
      for (let ty = Math.floor(top / T); ty <= Math.floor((top + size.h) / T); ty++) {
        if (ty < 0 || ty >= n) continue;
        const wx = ((tx % n) + n) % n;
        tiles.push({ key: `${view.z}/${tx}/${ty}`, x: tx * T - left, y: ty * T - top, url: `https://tile.openstreetmap.org/${view.z}/${wx}/${ty}.png` });
      }
  }

  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: '#E8E4DC' }} onLayout={onLayout}>
      {tiles.map((t) => <Image key={t.key} source={{ uri: t.url }} style={{ position: 'absolute', left: t.x, top: t.y, width: T, height: T }} />)}
      {view && markers.map((m) => (
        <Pressable key={m.id} onPress={() => onSelect?.(m.id)}
          style={{ position: 'absolute', left: px(m.lng, view.z) - view.cx + size.w / 2 - 19, top: py(m.lat, view.z) - view.cy + size.h / 2 - 46 }}>
          <MapPin active={m.id === selected} />
        </Pressable>
      ))}
      {interactive && (
        <View style={{ position: 'absolute', right: 12, top: 12, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.white,
          shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6 }}>
          {[['add', 1], ['remove', -1]].map(([icon, d]) => (
            <Pressable key={icon as string} onPress={() => setZoomDelta((v) => v + (d as number))} accessibilityLabel={d === 1 ? 'Zoom in' : 'Zoom out'}
              style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderBottomWidth: d === 1 ? 1 : 0, borderColor: colors.input }}>
              <Ionicons name={icon as any} size={20} color={colors.heading} />
            </Pressable>
          ))}
        </View>
      )}
      <OsmAttribution />
    </View>
  );
}
