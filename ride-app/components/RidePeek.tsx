// components/RidePeek.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Ride } from '../types/models';
import { useTheme } from '../hooks/useTheme';

export function RidePeek({ ride }: { ride: Ride }) {
  const { colors } = useTheme();
  if (!ride) return null;

  const date = new Date(ride.dateISO);
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const day = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const statusMeta = (() => {
    const map: Record<string, { label: string; color: string }> = {
      open: { label: 'Accepting', color: colors.primary },
      matched: { label: 'Matched', color: colors.success },
      enroute: { label: 'In Progress', color: '#06B6D4' },
      completed: { label: 'Completed', color: colors.textSecondary },
      cancelled: { label: 'Cancelled', color: '#EF4444' },
    };
    return map[ride.status] || { label: ride.status, color: colors.textSecondary };
  })();

  return (
    <View style={{ gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>
        {ride.origin} → {ride.destination}
      </Text>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar" size={16} color={colors.textSecondary} />
          <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{day}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="time" size={16} color={colors.textSecondary} />
          <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{time}</Text>
        </View>
        <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: statusMeta.color + '20', borderWidth: StyleSheet.hairlineWidth, borderColor: statusMeta.color + '40' }}>
          <Text style={{ color: statusMeta.color, fontWeight: '800', fontSize: 12 }}>{statusMeta.label}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="people" size={16} color={colors.textSecondary} />
          <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{ride.seatsLeft} seats</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="pricetag" size={16} color={colors.textSecondary} />
          <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>${ride.price}</Text>
        </View>
      </View>
      <Text style={{ color: colors.textSecondary }}>
        Driver: {ride.driver.name} {ride.driver.verified ? '• Verified' : ''} • {ride.driver.rating}★
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metaItem: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
});
