import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';

type Coords = { lat: number; lng: number };

export function MiniRouteMap({ from, to }: { from?: Coords; to?: Coords }) {
  const { colors } = useTheme();
  // If no from coordinate, show a graceful placeholder
  if (!from) {
    return (
      <View style={{ height: 90, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
        <Ionicons name="map" size={16} color={colors.textSecondary} />
        <Text style={{ color: colors.textSecondary, fontWeight: '700', marginTop: 6 }}>No route to preview</Text>
      </View>
    );
  }

  // When only pickup is available, center on it and show a single pin
  if (from && !to) {
    return (
      <MapView
        provider={PROVIDER_DEFAULT}
        pointerEvents="none"
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        style={{ height: 90, borderRadius: 12, overflow: 'hidden' }}
        initialRegion={{
          latitude: from.lat,
          longitude: from.lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        <Marker coordinate={{ latitude: from.lat, longitude: from.lng }} />
      </MapView>
    );
  }

  // Both pins available: fit a small route preview
  const latDelta = Math.max(Math.abs(from.lat - (to as Coords).lat) * 3, 0.05);
  const lngDelta = Math.max(Math.abs(from.lng - (to as Coords).lng) * 3, 0.05);

  return (
    <MapView
      provider={PROVIDER_DEFAULT}
      pointerEvents="none"
      scrollEnabled={false}
      zoomEnabled={false}
      rotateEnabled={false}
      pitchEnabled={false}
      style={{ height: 90, borderRadius: 12, overflow: 'hidden' }}
      initialRegion={{
        latitude: (from.lat + (to as Coords).lat) / 2,
        longitude: (from.lng + (to as Coords).lng) / 2,
        latitudeDelta: latDelta,
        longitudeDelta: lngDelta,
      }}
    >
      <Marker coordinate={{ latitude: from.lat, longitude: from.lng }} />
      <Marker coordinate={{ latitude: (to as Coords).lat, longitude: (to as Coords).lng }} />
      <Polyline
        strokeWidth={3}
        coordinates={[
          { latitude: from.lat, longitude: from.lng },
          { latitude: (to as Coords).lat, longitude: (to as Coords).lng },
        ]}
      />
    </MapView>
  );
}
