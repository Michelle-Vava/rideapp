import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { rides, profile, role } = useStore();

  const stats = useMemo(() => {
    if (role === 'driver') {
      const asDriver = rides.filter(r => r.driver?.id === profile.id);
      const completed = asDriver.filter(r => r.status === 'completed');
      const earnings = completed.reduce((sum, r) => sum + ((r.passengers?.length || 0) * (r.price || 0)), 0);
      const trips = completed.length;
      const rating = completed.length ? (completed.reduce((s, r) => s + (r.driver?.rating || 0), 0) / completed.length) : 0;
      return { mode: 'driver' as const, earnings: Math.round(earnings), trips, rating: rating ? rating.toFixed(1) : '—' };
    }
    const asPassenger = rides.filter(r => (r.passengers || []).some(p => p.id === profile.id));
    const completed = asPassenger.filter(r => r.status === 'completed');
    const trips = completed.length;
    const co2 = completed.reduce((sum, r) => sum + (r.carbonSavingKg || 0), 0);
    const savings = completed.reduce((sum, r) => sum + Math.max(0, (r.distanceKm || 0) * 0.35 - (r.price || 0)), 0);
    return { mode: 'passenger' as const, trips, co2: Math.round(co2), savings: Math.round(savings) };
  }, [rides, profile.id, role]);

  const weekly = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - 6); // include today + past 6 days
    const inRange = (d: Date) => d >= new Date(start.toDateString()) && d <= now;
    if (role === 'driver') {
      const asDriver = rides.filter(r => r.driver?.id === profile.id);
      const weekCompleted = asDriver.filter(r => r.status === 'completed' && inRange(new Date(r.dateISO)));
      const earnings = weekCompleted.reduce((sum, r) => sum + ((r.passengers?.length || 0) * (r.price || 0)), 0);
      const trips = weekCompleted.length;
      return { label: 'This Week', primaryLabel: 'Earned', primary: `$${Math.round(earnings)}`, secondaryLabel: 'Trips', secondary: `${trips}` } as const;
    } else {
      const asPassenger = rides.filter(r => (r.passengers || []).some(p => p.id === profile.id));
      const weekCompleted = asPassenger.filter(r => r.status === 'completed' && inRange(new Date(r.dateISO)));
      const co2 = weekCompleted.reduce((sum, r) => sum + (r.carbonSavingKg || 0), 0);
      const savings = weekCompleted.reduce((sum, r) => sum + Math.max(0, (r.distanceKm || 0) * 0.35 - (r.price || 0)), 0);
      const trips = weekCompleted.length;
      return { label: 'This Week', primaryLabel: 'CO₂ Saved', primary: `${Math.round(co2)}kg`, secondaryLabel: 'Trips', secondary: `${trips}`, tertiaryLabel: 'Est. Saved', tertiary: `$${Math.round(savings)}` } as const;
    }
  }, [rides, profile.id, role]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: 'My Stats', headerShown: true }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: bottomContentPadding(insets) }} scrollIndicatorInsets={bottomScrollIndicators(insets)}>
        {/* Weekly summary */}
        {weekly && (
          <Card style={{ marginBottom: 12, paddingVertical: 12 }}>
            <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>{weekly.label}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{weekly.primaryLabel}</Text>
                <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{weekly.primary}</Text>
              </View>
              <View style={{ width: 1, height: 28, backgroundColor: colors.border, marginHorizontal: 8 }} />
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{weekly.secondaryLabel}</Text>
                <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{weekly.secondary}</Text>
              </View>
              {'tertiary' in weekly && (
                <>
                  <View style={{ width: 1, height: 28, backgroundColor: colors.border, marginHorizontal: 8 }} />
                  <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{(weekly as any).tertiaryLabel}</Text>
                    <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{(weekly as any).tertiary}</Text>
                  </View>
                </>
              )}
            </View>
          </Card>
        )}
        <Card style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {stats.mode === 'driver' ? (
              <>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <Text style={{ marginTop: 4, color: colors.textSecondary }}>Rating</Text>
                  <Text style={{ marginTop: 4, color: colors.text, fontWeight: '900', fontSize: 18 }}>{stats.rating}</Text>
                </View>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Ionicons name="cash" size={16} color={colors.success} />
                  <Text style={{ marginTop: 4, color: colors.textSecondary }}>Earned</Text>
                  <Text style={{ marginTop: 4, color: colors.text, fontWeight: '900', fontSize: 18 }}>${stats.earnings}</Text>
                </View>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Ionicons name="car" size={16} color={colors.primary} />
                  <Text style={{ marginTop: 4, color: colors.textSecondary }}>Trips</Text>
                  <Text style={{ marginTop: 4, color: colors.text, fontWeight: '900', fontSize: 18 }}>{stats.trips}</Text>
                </View>
              </>
            ) : (
              <>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Ionicons name="leaf" size={16} color={colors.success} />
                  <Text style={{ marginTop: 4, color: colors.textSecondary }}>CO₂ Saved</Text>
                  <Text style={{ marginTop: 4, color: colors.text, fontWeight: '900', fontSize: 18 }}>{(stats as any).co2}kg</Text>
                </View>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Ionicons name="wallet" size={16} color={colors.warning} />
                  <Text style={{ marginTop: 4, color: colors.textSecondary }}>Estimated Saved</Text>
                  <Text style={{ marginTop: 4, color: colors.text, fontWeight: '900', fontSize: 18 }}>${(stats as any).savings}</Text>
                </View>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Ionicons name="walk" size={16} color={colors.primary} />
                  <Text style={{ marginTop: 4, color: colors.textSecondary }}>Trips</Text>
                  <Text style={{ marginTop: 4, color: colors.text, fontWeight: '900', fontSize: 18 }}>{stats.trips}</Text>
                </View>
              </>
            )}
          </View>
        </Card>

        {/* Placeholder for chart area: simple bars for last 5 rides earnings */}
        <Card>
          <Text style={{ color: colors.text, fontWeight: '800', marginBottom: 8 }}>{stats.mode === 'driver' ? 'Recent Earnings' : 'Recent Activity'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 120 }}>
            {rides.slice(-5).map((r, i) => {
              const value = stats.mode === 'driver' ? ((r.passengers?.length || 0) * (r.price || 0)) : (r.carbonSavingKg || 0);
              const scale = stats.mode === 'driver' ? 3 : 1.2;
              const h = Math.min(110, value * scale);
              return (
                <View key={r.id || i} style={{ width: 20, height: Math.max(4, h), backgroundColor: colors.primary, borderRadius: 6 }} />
              );
            })}
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({});
