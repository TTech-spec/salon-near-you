import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { MapPin } from './MapPin';
import { OsmAttribution } from './OsmAttribution';
import { OSM_TILE_URL, OsmMapProps } from './osm';

/** Native map drawn with OpenStreetMap tiles (Apple/Google base map hidden). */
export function OsmMap({ markers, selected, onSelect, interactive = true }: OsmMapProps) {
  const ref = useRef<MapView>(null);
  const first = markers[0];

  // Zoom to fit all pins whenever the list changes.
  useEffect(() => {
    if (markers.length > 1) {
      ref.current?.fitToCoordinates(markers.map((m) => ({ latitude: m.lat, longitude: m.lng })), {
        edgePadding: { top: 80, right: 60, bottom: 220, left: 60 }, animated: true,
      });
    }
  }, [markers.map((m) => m.id).join()]);

  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={ref}
        style={{ flex: 1 }}
        mapType={Platform.OS === 'android' ? 'none' : 'standard'}
        rotateEnabled={false}
        pitchEnabled={false}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        showsUserLocation={interactive}
        toolbarEnabled={false}
        initialRegion={{ latitude: first?.lat ?? 6.5244, longitude: first?.lng ?? 3.3792, latitudeDelta: markers.length > 1 ? 0.15 : 0.02, longitudeDelta: markers.length > 1 ? 0.15 : 0.02 }}>
        <UrlTile urlTemplate={OSM_TILE_URL} maximumZ={19} flipY={false} shouldReplaceMapContent tileSize={256} />
        {markers.map((m) => (
          <Marker key={m.id} coordinate={{ latitude: m.lat, longitude: m.lng }} anchor={{ x: 0.5, y: 1 }}
            onPress={() => onSelect?.(m.id)} tracksViewChanges={false}>
            <MapPin active={m.id === selected} />
          </Marker>
        ))}
      </MapView>
      <OsmAttribution />
    </View>
  );
}
