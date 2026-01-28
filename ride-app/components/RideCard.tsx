// components/RideCard.tsx
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { MotiView } from 'moti';
import { Ride } from '../types/models';
import { useTheme } from '../hooks/useTheme';
import { Card } from './ui/Card';
import { CARD_PADDING, CARD_RADIUS, getSeatState } from '../lib/ui';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { DEMO_PLACES } from '../data/places';
import { shareRide, ShareRideData } from '../lib/share';
import { useStore } from '../store';
import { buildStaticMapURL, buildStaticMapURLFromCoords } from '../lib/staticMap';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

interface RideCardProps {
  ride: Ride;
  onSaveToggle?: () => void; // optional; favorite UI removed
  /** When true, removes outer horizontal margins to avoid overflow in tight horizontal lists. */
  noMargin?: boolean;
}

export const RideCard = React.memo(function RideCard({ ride, onSaveToggle, noMargin = false }: RideCardProps) {
  const { colors } = useTheme();
  const role = useStore(s => s.role);
  const profile = useStore(s => s.profile);
  const ratings = useStore(s => s.ratingsByRide);
  const router2 = useRouter();
  const isMine = profile?.id && ride.driver.id === profile.id;
  
  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/(tabs)/ride/${ride.id}`);
  };

  // Favorite/Save removed for now to declutter card UI

  const handleQuickBook = () => {
    // Removed - navigation to details instead
  };

  const formatTime = (dateISO: string) => {
    const date = new Date(dateISO);
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === now.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    const timeString = date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit' 
    });

    if (isToday) return `Today, ${timeString}`;
    if (isTomorrow) return `Tomorrow, ${timeString}`;
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric', 
      minute: '2-digit' 
    });
  };

  const seatState = getSeatState(ride.dateISO, ride.seatsLeft, ride.status);
  const roleAccent = (role === 'driver' && isMine) ? colors.warning : colors.primary;
  const statusColor = (() => {
    const map: Record<string, string> = {
      open: roleAccent,
      matched: role === 'driver' ? colors.warning : colors.success,
      enroute: '#06B6D4',
      completed: colors.textSecondary,
      cancelled: '#EF4444',
    };
    return map[ride.status] || colors.textSecondary;
  })();
  const statusLabel = (() => {
    const map: Record<string, string> = {
      open: 'Accepting',
      matched: 'Matched',
      enroute: 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return map[ride.status] || ride.status;
  })();

  const timeShort = new Date(ride.dateISO).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  // Derive coords for preview and directions
  const fromLat = typeof ride.originLat === 'number' ? ride.originLat : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.origin.toLowerCase())?.lat;
  const fromLng = typeof ride.originLng === 'number' ? ride.originLng : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.origin.toLowerCase())?.lng;
  const toLat = typeof ride.destLat === 'number' ? ride.destLat : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.destination.toLowerCase())?.lat;
  const toLng = typeof ride.destLng === 'number' ? ride.destLng : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.destination.toLowerCase())?.lng;
  const [mapReady, setMapReady] = useState(false);

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', damping: 15, stiffness: 150 }}
    >
      <Pressable 
        onPress={handlePress}
        style={({ pressed }) => ([{ transform: [{ scale: pressed ? 0.985 : 1 }] }])}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`Ride from ${ride.origin} to ${ride.destination}, ${formatTime(ride.dateISO)}, $${ride.price} per seat, ${ride.seatsLeft} seats available, Driver: ${ride.driver.name}`}
        accessibilityHint="Double tap to view ride details"
      >
        <Card style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            padding: CARD_PADDING,
            borderRadius: CARD_RADIUS,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
          },
          // Ensure the card doesn't overflow its container in horizontal scrollers
          noMargin ? { marginHorizontal: 0 } : null,
        ]}>

          {/* Top row: route + price with map thumbnail at top-right */}
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={[styles.routeText, { color: colors.text }]}
                accessibilityRole="header"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {ride.origin} → {ride.destination}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <View style={styles.metaItem}><Ionicons name="time" size={14} color={colors.textSecondary} /><Text style={[styles.metaText, { color: colors.textSecondary }]}>{timeShort}</Text></View>
                <View style={styles.metaItem}><Ionicons name="people" size={14} color={roleAccent} /><Text style={[styles.metaText, { color: colors.textSecondary }]}>{ride.seatsLeft} {ride.seatsLeft===1?'seat':'seats'}</Text></View>
                {typeof ride.distanceKm === 'number' && (
                  <View style={styles.metaItem}><Ionicons name="location" size={14} color={colors.textSecondary} /><Text style={[styles.metaText, { color: colors.textSecondary }]}>{Math.round(ride.distanceKm)} km</Text></View>
                )}
                {/* Status Badge */}
                <View style={{ marginLeft: 'auto' }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                    backgroundColor: `${statusColor}20`,
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: `${statusColor}40`,
                  }}>
                    <Ionicons
                      name={ride.status === 'enroute' ? 'navigate' : ride.status === 'matched' ? 'checkmark-circle' : ride.status === 'open' ? 'people' : ride.status === 'completed' ? 'flag' : 'close-circle'}
                      size={12}
                      color={statusColor}
                    />
                    <Text style={{ color: statusColor, fontWeight: '800', fontSize: 12 }}>{statusLabel}</Text>
                  </View>
                </View>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.priceInline, { color: colors.text }]}>${ride.price}</Text>
              {/* Map thumbnail */}
              {typeof fromLat === 'number' && typeof fromLng === 'number' ? (
                <View style={{ marginTop: 6 }}>
                  <View style={{ width: 110, height: 80, borderRadius: 12, overflow: 'hidden' }}>
                    <MapView
                      provider={PROVIDER_DEFAULT}
                      pointerEvents="none"
                      scrollEnabled={false}
                      zoomEnabled={false}
                      rotateEnabled={false}
                      pitchEnabled={false}
                      style={{ flex: 1 }}
                      initialRegion={{
                        latitude: typeof toLat === 'number' ? (fromLat + toLat) / 2 : fromLat,
                        longitude: typeof toLng === 'number' ? (fromLng + toLng) / 2 : fromLng,
                        latitudeDelta: typeof toLat === 'number' && typeof toLng === 'number' ? Math.max(Math.abs(fromLat - toLat) * 3, 0.05) : 0.05,
                        longitudeDelta: typeof toLat === 'number' && typeof toLng === 'number' ? Math.max(Math.abs(fromLng - toLng) * 3, 0.05) : 0.05,
                      }}
                      onMapReady={() => setMapReady(true)}
                    >
                      <Marker coordinate={{ latitude: fromLat, longitude: fromLng }} title="Pickup" description={ride.origin} />
                      {typeof toLat === 'number' && typeof toLng === 'number' && (
                        <>
                          <Marker coordinate={{ latitude: toLat, longitude: toLng }} title="Dropoff" description={ride.destination} />
                          <Polyline
                            strokeWidth={3}
                            coordinates={[
                              { latitude: fromLat, longitude: fromLng },
                              { latitude: toLat, longitude: toLng },
                            ]}
                          />
                        </>
                      )}
                    </MapView>
                    {!mapReady && (
                      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#00000010' }} />
                    )}
                  </View>
                </View>
              ) : (
                <View style={{ width: 110, height: 80, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, marginTop: 6 }}>
                  <Ionicons name="map" size={16} color={colors.textSecondary} />
                </View>
              )}
            </View>
          </View>

          {/* Driver info (single row, compact) */}
          <View style={[styles.driverSection, { marginTop: 10 }]}>
            <View style={[styles.driverAvatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.driverInitial}>{ride.driver.name.charAt(0)}</Text>
              {ride.driver.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                </View>
              )}
            </View>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[styles.driverName, { color: colors.text }]} numberOfLines={1} ellipsizeMode="tail">{ride.driver.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="star" size={14} color="#fbbf24" />
                <Text style={[styles.ratingText, { color: colors.textSecondary }]}>{ride.driver.rating.toFixed(1)}{typeof ride.ratingsCount === 'number' ? ` • ${ride.ratingsCount}` : ''}</Text>
              </View>
            </View>
          </View>
          {/* Optional minimalist amenities icons row */}
          {(ride.amenities && ride.amenities.length > 0) || typeof ride.carbonSavingKg === 'number' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
              {ride.amenities?.includes('ac') && (<Ionicons name="snow" size={14} color={colors.textSecondary} />)}
              {ride.amenities?.includes('music') && (<Ionicons name="musical-notes" size={14} color={colors.textSecondary} />)}
              {ride.amenities?.includes('luggage') && (<Ionicons name="briefcase" size={14} color={colors.textSecondary} />)}
              {ride.amenities?.includes('pet') && (<Ionicons name="paw" size={14} color={colors.textSecondary} />)}
              {typeof ride.carbonSavingKg === 'number' && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="leaf" size={14} color={colors.success} />
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary }}>{ride.carbonSavingKg} kg CO₂</Text>
                </View>
              )}
            </View>
          ) : null}
        </Card>
      </Pressable>
    </MotiView>
  );
}, (prev, next) => {
  const a = prev.ride;
  const b = next.ride;
  const sameRideCore = a.id === b.id
    && a.status === b.status
    && a.seatsLeft === b.seatsLeft
    && a.price === b.price
    && a.dateISO === b.dateISO
    && a.origin === b.origin
    && a.destination === b.destination;
  const sameDriver = a.driver.id === b.driver.id
    && a.driver.name === b.driver.name
    && a.driver.rating === b.driver.rating
    && !!a.driver.verified === !!b.driver.verified;
  const sameMeta = a.distanceKm === b.distanceKm
    && a.carbonSavingKg === b.carbonSavingKg
    && (Array.isArray(a.amenities) ? a.amenities.join(',') : '') === (Array.isArray(b.amenities) ? b.amenities.join(',') : '');
  const sameOpts = prev.noMargin === next.noMargin && prev.onSaveToggle === next.onSaveToggle;
  return sameRideCore && sameDriver && sameMeta && sameOpts;
});

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingRight: 0,
  },
  headerLeft: {
    flex: 1,
  },
  routeText: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  driverInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 2,
  },
  driverInfo: {
    flex: 1,
  },
  driverNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '500',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: { fontSize: 13, fontWeight: '600' },
  priceInline: { fontSize: 16, fontWeight: '800' },
});