import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '../../components/ui/BottomSheet';

export default function TripSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { rides, profile } = useStore();
  const ride = useMemo(() => rides.find(r => r.id === id), [rides, id]);
  const [ratingsOpen, setRatingsOpen] = useState(false);

  if (!ride) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.textSecondary }}>Ride not found.</Text>
      </View>
    );
  }

  const seatsFilled = Math.max(0, (ride.seatsTotal || 0) - (ride.seatsLeft || 0));
  const earnings = seatsFilled * (ride.price || 0);
  const isDriver = ride.driver.id === profile.id;
  const isPassenger = !isDriver && (ride.passengers || []).some(p => p.id === profile.id);

  const ratings = useMemo(() => {
    const avg = ride.driver?.rating || 4.9;
    const total = ride.ratingsCount || 120;
    const buckets = [5, 4, 3, 2, 1].map(stars => {
      const weight = stars >= Math.round(avg) ? 1.2 : 0.4;
      return { stars, count: Math.max(1, Math.round((total / 10) * weight)) };
    });
    const maxCount = Math.max(...buckets.map(b => b.count));
    return { avg, total, buckets, maxCount };
  }, [ride.driver?.rating, ride.ratingsCount]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: 'Trip Summary', headerShown: true }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: bottomContentPadding(insets) }} scrollIndicatorInsets={bottomScrollIndicators(insets)}>
        {/* Header */}
        <Card style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            <Text style={{ fontWeight: '900', color: colors.text }}>Completed Trip</Text>
          </View>
          <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 8 }}>
            {ride.origin}
            <Text style={{ color: colors.textSecondary }}> → </Text>
            {ride.destination}
          </Text>
          <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{new Date(ride.dateISO).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</Text>
        </Card>

        {isDriver ? (
          <>
            {/* Driver: seats + earnings + passenger list */}
            <Card style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ color: colors.textSecondary }}>Seats filled</Text>
                <Text style={{ color: colors.text, fontWeight: '800' }}>{seatsFilled}/{ride.seatsTotal}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ color: colors.textSecondary }}>Earnings</Text>
                <Text style={{ color: colors.text, fontWeight: '900' }}>${earnings.toFixed(0)}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                <Ionicons name="people" size={16} color={colors.textSecondary} />
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Passengers: {(ride.passengers || []).map(p => p.name).join(', ') || '—'}</Text>
              </View>
            </Card>

            <Card style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="star" size={16} color="#fbbf24" />
                <Text style={{ color: colors.text, fontWeight: '800' }}>Average rating</Text>
                <Text style={{ marginLeft: 'auto', color: colors.text, fontWeight: '900' }}>{ride.driver?.rating?.toFixed?.(1) ?? '4.9'}</Text>
              </View>
              <Pressable onPress={() => setRatingsOpen(true)} style={{ marginTop: 10, padding: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, alignItems: 'center' }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>View Feedback</Text>
              </Pressable>
            </Card>
          </>
        ) : (
          <>
            {/* Passenger: payment + driver info */}
            <Card style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ color: colors.textSecondary }}>Payment status</Text>
                <Text style={{ color: colors.text, fontWeight: '800' }}>{ride.payment?.status === 'paid' ? 'Paid' : 'Unpaid'}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ color: colors.textSecondary }}>Fare total</Text>
                <Text style={{ color: colors.text, fontWeight: '900' }}>${(ride.payment?.fareTotal ?? ride.price * 1).toFixed(0)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.textSecondary }}>Seats booked</Text>
                <Text style={{ color: colors.text, fontWeight: '800' }}>1</Text>
              </View>
              {ride.payment?.status !== 'paid' && (
                <Pressable onPress={() => router.push(`/posttrip/${ride.id}`)} style={{ marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>Pay & Rate</Text>
                </Pressable>
              )}
            </Card>

            <Card style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Ionicons name="person" size={16} color={colors.textSecondary} />
                <Text style={{ color: colors.text, fontWeight: '800' }}>Driver</Text>
              </View>
              <Text style={{ color: colors.text }}>{ride.driver.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                <Ionicons name="star" size={14} color="#fbbf24" />
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{ride.driver.rating} rating</Text>
                {ride.driver.verified && (
                  <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.success + '20' }}>
                    <Text style={{ color: colors.success, fontWeight: '800', fontSize: 12 }}>Verified</Text>
                  </View>
                )}
              </View>
              {ride.vehicle && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                  <Ionicons name="car" size={14} color={colors.textSecondary} />
                  <Text style={{ color: colors.textSecondary }}>{ride.vehicle.make} {ride.vehicle.model} • {ride.vehicle.color}</Text>
                </View>
              )}
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <Pressable onPress={() => router.push(`/receipt/${ride.id}`)} style={{ flex: 1, padding: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, alignItems: 'center' }}>
                  <Text style={{ color: colors.text, fontWeight: '800' }}>View receipt</Text>
                </Pressable>
                <Pressable onPress={() => router.push('/(tabs)/trips')} style={{ flex: 1, padding: 12, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>Go to Trips</Text>
                </Pressable>
              </View>
            </Card>
          </>
        )}

        {/* Bottom buttons: avoid duplicating 'Go to Trips' for passengers */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={() => router.back()} style={{ flex: 1, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>Back</Text>
          </Pressable>
          {isDriver && (
            <Pressable onPress={() => router.push('/(tabs)/trips')} style={{ flex: 1, padding: 12, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>Go to Trips</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <BottomSheet visible={ratingsOpen} onClose={() => setRatingsOpen(false)} title="Ratings & Feedback">
        <View style={{ gap: 8 }}>
          {ratings.buckets.map(b => (
            <View key={b.stars} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ width: 18, textAlign: 'right', color: colors.textSecondary }}>{b.stars}</Text>
              <Ionicons name="star" size={12} color="#fbbf24" />
              <View style={{ height: 8, backgroundColor: colors.primary + '20', borderRadius: 999, flex: 1, overflow: 'hidden' }}>
                <View style={{ width: `${(b.count / ratings.maxCount) * 100}%`, backgroundColor: colors.primary, height: 8 }} />
              </View>
              <Text style={{ width: 36, textAlign: 'right', color: colors.textSecondary }}>{b.count}</Text>
            </View>
          ))}
          <Text style={{ color: colors.textSecondary, marginTop: 6 }}>Average {ratings.avg.toFixed(1)} • {ratings.total} ratings</Text>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({});
