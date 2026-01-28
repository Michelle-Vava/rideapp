import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/ui/Card';

export default function ReceiptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { rides, myRequests, profile } = useStore();
  const ride = useMemo(() => rides.find(r => r.id === id), [rides, id]);

  const seatsBooked = useMemo(() => {
    if (!ride) return 0;
    // naive derivation: total - left if passenger completed
    const passengerCount = Math.max(0, (ride.seatsTotal || 0) - (ride.seatsLeft || 0));
    return passengerCount || 1;
  }, [ride]);

  const subtotal = (ride?.price || 0) * seatsBooked;
  const fee = Math.round(subtotal * 0.1 * 100) / 100; // 10% service fee
  const total = Math.round((subtotal + fee) * 100) / 100;

  return (
    <View style={{ flex:1, backgroundColor: colors.background, padding: 16, paddingBottom: insets.bottom + 16 }}>
      <Stack.Screen options={{ title: 'Receipt', headerShown: true }} />
      {!ride ? (
        <Text style={{ color: colors.textSecondary }}>Ride not found.</Text>
      ) : (
        <>
          <Card style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text }}>{ride.origin} → {ride.destination}</Text>
            <Text style={{ color: colors.textSecondary, marginTop: 4 }}>{new Date(ride.dateISO).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</Text>
          </Card>

          <Card style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Price per seat</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>${ride.price.toFixed(2)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary }}>Seats</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{seatsBooked}</Text>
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
          </Card>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => router.back()} style={{ flex:1, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontWeight: '800' }}>Back</Text>
            </Pressable>
            <Pressable onPress={() => router.push(`/(tabs)/ride/${ride.id}`)} style={{ flex:1, padding: 12, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>View Ride</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
});
