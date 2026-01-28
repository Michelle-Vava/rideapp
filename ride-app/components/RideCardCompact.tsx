// components/RideCardCompact.tsx
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { Ride } from '../types/models';
import { useTheme } from '../hooks/useTheme';
// Map snapshot removed for compact card to reduce clutter and avoid unstable previews
import { useStore } from '../store';

interface Props {
  ride: Ride;
  onPress?: () => void;
  onSaveToggle?: () => void;
}

export const RideCardCompact = React.memo(function RideCardCompact({ ride, onPress, onSaveToggle }: Props) {
  const { colors } = useTheme();
  const role = useStore(s => s.role);
  const profile = useStore(s => s.profile);
  const isMine = profile?.id && ride.driver.id === profile.id;

  const timeShort = new Date(ride.dateISO).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const statusMeta = (() => {
    const roleAccent = role === 'driver' && isMine ? colors.warning : colors.primary;
    const map: Record<string, { label: string; color: string }> = {
      open: { label: 'Accepting', color: roleAccent },
      matched: { label: 'Matched', color: role === 'driver' ? colors.warning : colors.success },
      enroute: { label: 'In Progress', color: '#06B6D4' },
      completed: { label: 'Completed', color: colors.textSecondary },
      cancelled: { label: 'Cancelled', color: '#EF4444' },
    };
    return map[ride.status] || { label: ride.status, color: colors.textSecondary };
  })();

  return (
    <MotiView from={{ opacity: 0.9 }} animate={{ opacity: 1 }}>
      <Pressable
        onPress={onPress}
        style={[styles.card, { backgroundColor: '#fff', borderColor: colors.border }]}
        accessibilityRole="button"
        accessibilityLabel={`${ride.origin} to ${ride.destination}, ${timeShort}, $${ride.price}, ${ride.seatsLeft} seats`}
      >
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.route, { color: colors.text }]} numberOfLines={1} ellipsizeMode="tail">
              {ride.origin} → {ride.destination}
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="time" size={14} color={colors.textSecondary} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>{timeShort}</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="people" size={14} color={(role === 'driver' && isMine) ? colors.warning : colors.primary} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {ride.seatsLeft} seats
                </Text>
              </View>
              {typeof ride.distanceKm === 'number' && (
                <View style={styles.metaItem}>
                  <Ionicons name="location" size={14} color={(role === 'driver' && isMine) ? colors.warning : colors.primary} />
                  <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                    {Math.round(ride.distanceKm)} km
                  </Text>
                </View>
              )}
              <Text style={{ fontWeight: '800', color: colors.text }}>${ride.price}</Text>
              <View style={{ marginLeft: 'auto' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: `${statusMeta.color}20`, borderWidth: StyleSheet.hairlineWidth, borderColor: `${statusMeta.color}40` }}>
                  <Ionicons name={ride.status === 'enroute' ? 'navigate' : ride.status === 'matched' ? 'checkmark-circle' : ride.status === 'open' ? 'people' : ride.status === 'completed' ? 'flag' : 'close-circle'} size={12} color={statusMeta.color} />
                  <Text style={{ color: statusMeta.color, fontWeight: '800', fontSize: 11 }}>{statusMeta.label}</Text>
                </View>
              </View>
            </View>

            {/* Amenities + quick meta */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
              {ride.amenities?.includes('ac') && (
                <View style={styles.amenity}><Ionicons name="snow" size={12} color={colors.textSecondary} /><Text style={styles.amenityText}>A/C</Text></View>
              )}
              {ride.amenities?.includes('music') && (
                <View style={styles.amenity}><Ionicons name="musical-notes" size={12} color={colors.textSecondary} /><Text style={styles.amenityText}>Music</Text></View>
              )}
              {ride.amenities?.includes('luggage') && (
                <View style={styles.amenity}><Ionicons name="briefcase" size={12} color={colors.textSecondary} /><Text style={styles.amenityText}>Luggage</Text></View>
              )}
              {ride.amenities?.includes('pet') && (
                <View style={styles.amenity}><Ionicons name="paw" size={12} color={colors.textSecondary} /><Text style={styles.amenityText}>Pet</Text></View>
              )}
              {typeof ride.durationMin === 'number' && (
                <View style={styles.amenity}><Ionicons name="navigate" size={12} color={colors.textSecondary} /><Text style={styles.amenityText}>{Math.round(ride.durationMin)}m</Text></View>
              )}
              {typeof ride.carbonSavingKg === 'number' && (
                <View style={styles.amenity}><Ionicons name="leaf" size={12} color={colors.success} /><Text style={styles.amenityText}>{ride.carbonSavingKg}kg CO₂</Text></View>
              )}
            </View>
          </View>
        </View>

      </Pressable>
    </MotiView>
  );
}, (prev, next) => {
  const a = prev.ride;
  const b = next.ride;
  // Compare key fields that affect rendering; ignore object identity
  const sameRideCore = a.id === b.id
    && a.status === b.status
    && a.seatsLeft === b.seatsLeft
    && a.price === b.price
    && a.dateISO === b.dateISO
    && a.origin === b.origin
    && a.destination === b.destination;
  const sameMeta = a.distanceKm === b.distanceKm
    && a.durationMin === b.durationMin
    && a.carbonSavingKg === b.carbonSavingKg
    && (Array.isArray(a.amenities) ? a.amenities.join(',') : '') === (Array.isArray(b.amenities) ? b.amenities.join(',') : '');
  const sameHandlers = prev.onPress === next.onPress && prev.onSaveToggle === next.onSaveToggle;
  return sameRideCore && sameMeta && sameHandlers;
});

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  route: {
    fontSize: 15,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  amenity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#0000000D',
  },
  amenityText: { fontSize: 11, fontWeight: '700' },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  priceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  priceText: { color: '#fff', fontWeight: '800' },
});
