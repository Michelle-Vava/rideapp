import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { apiGetMyVehicleSummaries, VehicleSummary } from '../../lib/api';
import { shortId } from '../../lib/format';

type Props = {
  value?: string; // vehicle id
  onChange: (vehicleId: string | undefined) => void;
};

export function VehiclePicker({ value, onChange }: Props) {
  const { colors, isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [vehicles, setVehicles] = useState<VehicleSummary[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const v = await apiGetMyVehicleSummaries();
        if (!cancelled) setVehicles(v);
      } catch (e: any) {
        if (!cancelled) setError(e?.message || 'Failed to load vehicles');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.surface + '20' : colors.surface, borderColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ActivityIndicator color={colors.primary} />
          <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Loading vehicles…</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.surface + '20' : colors.surface, borderColor: colors.border }]}> 
        <Text style={{ color: colors.error, fontWeight: '700', marginBottom: 8 }}>Could not load vehicles</Text>
        <Text style={{ color: colors.textSecondary }}>{error}</Text>
      </View>
    );
  }

  if (!vehicles.length) {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.surface + '20' : colors.surface, borderColor: colors.border }]}> 
        <Text style={{ color: colors.textSecondary }}>No vehicles yet.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: isDark ? colors.surface + '20' : colors.surface, borderColor: colors.border }]}> 
      <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 10 }}>Select Vehicle</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {vehicles.map(v => {
          const active = v.id === value;
          return (
            <Pressable
              key={v.id}
              onPress={() => onChange(active ? undefined : v.id)}
              style={({ pressed }) => [{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 12,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: active ? colors.primary : colors.border,
                backgroundColor: active ? colors.primary + '15' : 'transparent',
                transform: [{ scale: pressed ? 0.98 : 1 }],
              }]}
            >
              <Ionicons name="car" size={16} color={active ? colors.primary : colors.textSecondary} />
              <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '700', marginLeft: 8 }} numberOfLines={1}>
                {v.label}
              </Text>
              <Text style={{ color: colors.textSecondary, marginLeft: 8 }}>• {shortId(v.id)}</Text>
              {v.openRequests > 0 && (
                <View style={{ marginLeft: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, backgroundColor: colors.warning + '26' }}>
                  <Text style={{ color: colors.warning, fontWeight: '800', fontSize: 11 }}>{v.openRequests} req</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
    marginBottom: 12,
  },
});
