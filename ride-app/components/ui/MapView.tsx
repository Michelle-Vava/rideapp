// components/ui/MapView.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { colors, radius, spacing, type } from '../../lib/theme';

interface MapViewProps {
  origin: string;
  destination: string;
  height?: number;
  showRoute?: boolean;
  interactive?: boolean;
}

export function MapView({ 
  origin, 
  destination, 
  height = 180, 
  showRoute = true, 
  interactive = false 
}: MapViewProps) {
  return (
    <View style={{
      height,
      borderRadius: radius.md,
      backgroundColor: '#e5f3ff',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Map background pattern */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.1,
      }}>
        {/* Grid pattern to simulate map */}
        {Array.from({ length: Math.floor(height / 9) }).map((_, i) => (
          <View
            key={`h-${i}`}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: i * 9,
              height: 1,
              backgroundColor: '#666',
            }}
          />
        ))}
        {Array.from({ length: 15 }).map((_, i) => (
          <View
            key={`v-${i}`}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: i * 20,
              width: 1,
              backgroundColor: '#666',
            }}
          />
        ))}
      </View>

      {/* Route line */}
      {showRoute && (
        <View style={{
          position: 'absolute',
          top: height / 2 - 1.5,
          left: 40,
          right: 40,
          height: 3,
          backgroundColor: colors.primary,
          borderRadius: 1.5,
        }} />
      )}

      {/* Origin marker */}
      <View style={{
        position: 'absolute',
        top: height / 2 - 10,
        left: 30,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: colors.success,
        borderWidth: 3,
        borderColor: 'white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
      }} />

      {/* Destination marker */}
      <View style={{
        position: 'absolute',
        top: height / 2 - 10,
        right: 30,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: colors.danger,
        borderWidth: 3,
        borderColor: 'white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
      }} />

      {/* Map controls overlay */}
      <View style={{
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 6,
        padding: 6,
      }}>
        <Text style={{ fontSize: 12, color: colors.textSecLight }}>🗺️ Map</Text>
      </View>

      {/* Interactive indicator */}
      {interactive && (
        <View style={{
          position: 'absolute',
          bottom: 10,
          left: 10,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderRadius: 6,
          padding: 4,
        }}>
          <Text style={{ fontSize: 10, color: colors.textSecLight }}>Tap to expand</Text>
        </View>
      )}
    </View>
  );
}

interface RouteMapProps {
  origin: string;
  destination: string;
  className?: string;
}

export function RouteMap({ origin, destination, className }: RouteMapProps) {
  return (
    <View className={className}>
      <MapView origin={origin} destination={destination} interactive={true} />
      
      <View style={{ marginTop: spacing(2) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
          <View style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: colors.success,
            marginRight: spacing(2),
          }} />
          <Text style={[type.body, { color: colors.textPriLight, flex: 1 }]}>
            {origin}
          </Text>
        </View>
        
        <View style={{
          width: 2,
          height: 20,
          backgroundColor: colors.borderLight,
          marginLeft: 5,
          marginVertical: 4
        }} />
        
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: colors.danger,
            marginRight: spacing(2),
          }} />
          <Text style={[type.body, { color: colors.textPriLight, flex: 1 }]}>
            {destination}
          </Text>
        </View>
      </View>
    </View>
  );
}