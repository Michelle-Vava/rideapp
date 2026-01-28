import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding } from '../../../lib/ui';
import { useStore } from '../../../store';
import { useTheme } from '../../../hooks/useTheme';
import { showUndoToast } from '../../../lib/undoActions';
import { useToastStore } from '../../../lib/smartToast';
import { AppHeader } from '../../../components/ui/AppHeader';
import { showWarningToast } from '../../../lib/validationToasts';

export default function PassengersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { rides, approveRequest, denyRequest, removePassenger } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const ride = useMemo(() => rides.find(r => r.id === id), [rides, id]);
  const passengers = ride?.passengers || [];
  const pending = ride?.pendingRequests || [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Passengers" showRoleToggle={false} onBack={() => router.back()} />

  <View style={{ padding: 16, paddingBottom: bottomContentPadding(insets, 0) }}>
        {/* Pending requests section */}
        {pending.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Ionicons name="time" size={16} color={colors.warning} />
              <Text style={{ fontWeight: '800', color: colors.text }}>Pending Requests</Text>
              <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.warning + '20' }}>
                <Text style={{ color: colors.warning, fontWeight: '800', fontSize: 12 }}>{pending.length}</Text>
              </View>
            </View>
            {pending.map(p => (
              <View key={p.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: colors.text }}>{p.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <Ionicons name="star" size={14} color="#fbbf24" />
                    <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{p.rating} rating</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable onPress={() => showWarningToast(`Deny ${p.name}'s request?`, () => denyRequest(ride!.id as any, p.id as any))} style={[styles.btn, { borderColor: colors.border }]}> 
                    <Ionicons name="close" size={16} color={colors.text} />
                    <Text style={{ color: colors.text, fontWeight: '700' }}>Deny</Text>
                  </Pressable>
                  <Pressable onPress={() => showWarningToast(`Approve ${p.name}?`, () => approveRequest(ride!.id as any, p.id as any))} style={[styles.btnPrimary, { backgroundColor: colors.success }]}> 
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '800' }}>Approve</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Confirmed passengers */}
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Ionicons name="people" size={16} color={colors.primary} />
            <Text style={{ fontWeight: '800', color: colors.text }}>Confirmed Passengers</Text>
            <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.primary + '20' }}>
              <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>{passengers.length}</Text>
            </View>
          </View>
          {passengers.length === 0 ? (
            <Text style={{ color: colors.textSecondary }}>No passengers reserved yet.</Text>
          ) : (
            passengers.map(p => (
              <View key={p.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: colors.text }}>{p.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <Ionicons name="star" size={14} color="#fbbf24" />
                    <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{p.rating} rating</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable onPress={() => router.push(`/chat/${ride!.id}?to=${p.id}`)} style={[styles.btn, { borderColor: colors.border }]}>
                    <Ionicons name="chatbubble-ellipses" size={16} color={colors.text} />
                    <Text style={{ color: colors.text, fontWeight: '700' }}>Message</Text>
                  </Pressable>
                  {p.phone && (
                    <Pressable onPress={() => Linking.openURL(`sms:${p.phone}`)} style={[styles.btn, { borderColor: colors.border }]}>
                      <Ionicons name="chatbubble-ellipses" size={16} color={colors.text} />
                      <Text style={{ color: colors.text, fontWeight: '700' }}>Text</Text>
                    </Pressable>
                  )}
                  {p.phone && (
                    <Pressable onPress={() => Linking.openURL(`tel:${p.phone}`)} style={[styles.btn, { borderColor: colors.border }]}>
                      <Ionicons name="call" size={16} color={colors.text} />
                      <Text style={{ color: colors.text, fontWeight: '700' }}>Call</Text>
                    </Pressable>
                  )}
                  <Pressable
                    onPress={() => {
                      showWarningToast('Remove this passenger from the ride?', () => {
                        const rideId = ride!.id as any;
                        const userId = p.id as any;
                        removePassenger(rideId, userId);
                        showUndoToast({
                          type: 'CANCEL_RIDE',
                          label: 'Passenger removed',
                          data: { rideId, userId },
                          undoFn: () => {
                            // Re-add removed passenger and adjust seats
                            const state = useStore.getState();
                            const latest = state.rides.find(r => r.id === rideId);
                            if (!latest) return;
                            const seatsLeft = Math.max(0, (latest.seatsLeft || 0) - 1);
                            state.updateRide(rideId, { passengers: [...(latest.passengers || []), p], seatsLeft });
                          }
                        }, 8000);
                      });
                    }}
                    style={[styles.btnDanger, { backgroundColor: '#ef4444' }]}
                  >
                    <Ionicons name="remove-circle" size={16} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '800' }}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 10,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  btnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  btnDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
});
