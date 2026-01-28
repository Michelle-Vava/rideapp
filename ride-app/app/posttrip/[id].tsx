import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';

export default function PostTripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const {
    rides,
    role,
    profile,
    markRidePaid,
    setRating,
    updateRide,
    ratePassenger,
    passengerRatings,
  } = useStore();

  const ride = useMemo(() => rides.find(r => r.id === id), [rides, id]);
  const isPassengerView = role === 'passenger' && ride && (ride.passengers || []).some(p => p.id === profile.id);
  const isDriverView = role === 'driver' && ride && ride.driver.id === profile.id;

  const seatsFilled = useMemo(() => {
    if (!ride) return 0;
    return Math.max(0, (ride.seatsTotal || 0) - (ride.seatsLeft || 0));
  }, [ride]);

  const subtotal = (ride?.price || 0) * seatsFilled;
  const fee = Math.round(subtotal * 0.1 * 100) / 100; // 10% service fee
  const total = Math.round((subtotal + fee) * 100) / 100;

  const [stars, setStars] = useState<number>(5);
  const [paying, setPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'demo'>('demo');
  const paid = ride?.payment?.status === 'paid';

  const onPayNow = async () => {
    if (!ride) return;
    setPaying(true);
    // Simulate instant payment in demo
    setTimeout(() => {
      markRidePaid(ride.id as any, total, paymentMethod);
      setPaying(false);
    }, 500);
  };

  const onSubmitRating = () => {
    if (!ride) return;
    // Passenger rating for the ride/driver
    if (isPassengerView) {
      if (ride.payment?.status !== 'paid') {
        return; // block until payment is complete
      }
      setRating(ride.id as any, stars);
      updateRide(ride.id as any, { ratingStatus: 'complete', passengerRated: true });
      router.replace('/(tabs)/trips');
      return;
    }
  };

  const onDoneDriver = () => {
    // Mark driver-rated complete and return to trips
    if (ride) {
      updateRide(ride.id as any, { driverRated: true, ratingStatus: 'complete' });
    }
    router.replace('/(tabs)/trips');
  };

  if (!ride) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.textSecondary }}>Ride not found.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex:1, backgroundColor: colors.background, padding: 16, paddingBottom: insets.bottom + 16 }}>
      <Stack.Screen options={{ title: 'Trip Summary', headerShown: true }} />

      <Card style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text }}>{ride.origin} → {ride.destination}</Text>
        <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{new Date(ride.dateISO).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</Text>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="person" size={14} color={colors.textSecondary} />
            <Text style={{ color: colors.textSecondary }}>{ride.driver.name}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="people" size={14} color={colors.textSecondary} />
            <Text style={{ color: colors.textSecondary }}>{seatsFilled}/{ride.seatsTotal} seats</Text>
          </View>
        </View>
      </Card>

      {isPassengerView ? (
        <>
          {/* Payment section for passenger */}
          <Card style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Price per seat</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>${ride.price.toFixed(2)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Seats</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{seatsFilled}</Text>
            </View>
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Subtotal</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Service fee (10%)</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>${fee.toFixed(2)}</Text>
            </View>
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.textSecondary, fontWeight: '800' }}>Total</Text>
              <Text style={{ color: colors.text, fontWeight: '900' }}>${total.toFixed(2)}</Text>
            </View>
            <View style={{ height: 8 }} />
            {!paid ? (
              <>
                <Text style={{ color: colors.textSecondary, marginBottom: 8 }}>Payment method</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['card','cash','demo'] as const).map(method => (
                    <Pressable key={method} onPress={() => setPaymentMethod(method)} style={[styles.pill, { borderColor: paymentMethod === method ? colors.primary : colors.border, backgroundColor: paymentMethod === method ? colors.primary + '12' : 'transparent' }]}>
                      <Text style={{ color: paymentMethod === method ? colors.primary : colors.text }}>{method.toUpperCase()}</Text>
                    </Pressable>
                  ))}
                </View>
                <Pressable disabled={paying} onPress={onPayNow} style={[styles.cta, { backgroundColor: colors.primary, opacity: paying ? 0.6 : 1 }]}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>{paying ? 'Processing…' : 'Pay now'}</Text>
                </Pressable>
              </>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                <Text style={{ color: colors.text, fontWeight: '800' }}>Paid</Text>
              </View>
            )}
          </Card>

          {/* Rating the driver */}
          <Card style={{ marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontWeight: '800', marginBottom: 8 }}>Rate your driver</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
              {[1,2,3,4,5].map(s => (
                <Pressable key={s} onPress={() => setStars(s)}>
                  <Ionicons name={s <= stars ? 'star' : 'star-outline'} size={28} color={s <= stars ? '#fbbf24' : colors.textSecondary} />
                </Pressable>
              ))}
            </View>
            {!paid && (
              <Text style={{ color: colors.textSecondary, marginBottom: 6 }}>
                Please complete payment before submitting a rating.
              </Text>
            )}
            <Pressable disabled={!paid} onPress={onSubmitRating} style={[styles.cta, { backgroundColor: colors.primary, opacity: paid ? 1 : 0.6 }]}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>Submit rating</Text>
            </Pressable>
          </Card>
        </>
      ) : null}

      {isDriverView ? (
        <>
          {/* Earnings summary for driver */}
          <Card style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Seats filled</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{seatsFilled}/{ride.seatsTotal}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Earnings</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>${(ride.price * seatsFilled).toFixed(2)}</Text>
            </View>
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {ride.payment?.status === 'paid' ? (
                <>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={{ color: colors.text, fontWeight: '800' }}>Passenger paid</Text>
                </>
              ) : (
                <>
                  <Ionicons name="alert-circle" size={18} color={colors.warning} />
                  <Text style={{ color: colors.textSecondary }}>Awaiting payment</Text>
                </>
              )}
            </View>
          </Card>

          {/* Rate passengers */}
          <Card style={{ marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontWeight: '800', marginBottom: 8 }}>Rate passengers</Text>
            {(ride.passengers || []).length === 0 ? (
              <Text style={{ color: colors.textSecondary }}>No passengers to rate.</Text>
            ) : (
              <View style={{ gap: 10 }}>
                {(ride.passengers || []).map(p => {
                  const curr = (passengerRatings?.[ride.id as any] || {})[p.id as any] || 0;
                  return (
                    <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ color: colors.text, fontWeight: '700' }}>{p.name}</Text>
                      <View style={{ flexDirection: 'row' }}>
                        {[1,2,3,4,5].map(s => (
                          <Pressable key={s} onPress={() => ratePassenger(ride.id as any, p.id as any, s)} style={{ padding: 6 }}>
                            <Ionicons name={s <= curr ? 'star' : 'star-outline'} size={18} color={s <= curr ? colors.primary : colors.textSecondary} />
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </Card>

          <Pressable onPress={onDoneDriver} style={[styles.cta, { backgroundColor: colors.primary }]}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>Done</Text>
          </Pressable>
        </>
      ) : null}

      {/* Fallback actions */}
      {!isPassengerView && !isDriverView ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={() => router.back()} style={{ flex:1, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>Back</Text>
          </Pressable>
          <Pressable onPress={() => router.push(`/(tabs)/ride/${ride.id}`)} style={{ flex:1, padding: 12, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>View Ride</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cta: { marginTop: 8, borderRadius: 12, alignItems: 'center', paddingVertical: 12 },
  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
});
