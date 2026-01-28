import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding } from '../../../lib/ui';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../../store';
import { useTheme } from '../../../hooks/useTheme';
import { toastThenGo } from '../../../utils/flows';
import { MotiView } from 'moti';
import { Card } from '../../../components/ui/Card';
import { Tag } from '../../../components/ui/Tag';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { openDirections } from '../../../lib/deeplinks';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { useToastStore } from '../../../lib/smartToast';
import { Linking } from 'react-native';
import { getSeatState } from '../../../lib/ui';
import { showUndoToast } from '../../../lib/undoActions';
import { StickyFooter } from '../../../components/ui/StickyFooter';
import { Stepper } from '../../../components/ui/Stepper';
import { useCreateRide } from '../../../store/createRide';
import { DEMO_PLACES } from '../../../data/places';
import { SectionHeader } from '../../../components/SectionHeader';
import { Button } from '../../../components/ui/Button';
import { showWarningToast } from '../../../lib/validationToasts';
import { scheduleReminder } from '../../../lib/notifications';
import { copyRideUrl, shareRide } from '../../../lib/share';

export default function RideDetailScreen() {
  const { id, from, role: roleParam } = useLocalSearchParams<{ id: string; from?: string; role?: 'driver' | 'passenger' }>();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { rides, role, setRole, updateRide, requestSeat, profile, approveRequest, denyRequest, removePassenger, ratePassenger, passengerRatings, markRideStarted, markRideCompleted } = useStore();
  const { showToast } = useToastStore();
  const [contactUser, setContactUser] = useState<{ name: string; phone?: string } | null>(null);
  const [successSheet, setSuccessSheet] = useState<null | { title: string; message: string; cta?: { label: string; to: string } }>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [ratingsOpen, setRatingsOpen] = useState(false);
  const [seatPickerOpen, setSeatPickerOpen] = useState(false);
  const [seatCount, setSeatCount] = useState(1);
  const [mapError, setMapError] = useState(false);
  const [reminderOn, setReminderOn] = useState(false);
  const insets = useSafeAreaInsets();
  const { set: setDraft, reset: resetDraft } = useCreateRide();
  const [mapExpanded, setMapExpanded] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const ride = useMemo(() => rides.find(r => r.id === id), [rides, id]);

  // Align role with navigation intent when arriving from Trips
  React.useEffect(() => {
    if (roleParam === 'driver' || roleParam === 'passenger') {
      if (roleParam !== role) setRole(roleParam);
    }
  }, [roleParam]);
  const driverTrips = useMemo(() => {
    const r = rides.find(r => r.id === id);
    if (!r) return 0;
    return rides.filter(x => x.driver.id === r.driver.id).length;
  }, [rides, id]);
  const date = ride ? new Date(ride.dateISO) : null;
  const dateText = date
    ? `${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
    : '';

  const accent = role === 'driver' ? colors.warning : colors.primary;

  const statusMeta = ride ? (() => {
    // Map ride.status to UX badges aligned with Trips tabs
    // For drivers: open (with pendingRequests>0) => Pending Requests, open/matched => Upcoming, enroute => On the Way
    const hasPending = (ride.pendingRequests?.length || 0) > 0;
    if (ride.status === 'cancelled') return { label: 'Cancelled', color: '#EF4444', icon: 'close-circle' as const };
    if (ride.status === 'completed') return { label: 'Completed', color: colors.textSecondary, icon: 'flag' as const };
    if (ride.status === 'enroute') return { label: 'On the Way', color: colors.info, icon: 'navigate-circle' as const };
    if (ride.status === 'matched') return { label: 'Upcoming', color: colors.primary, icon: 'calendar' as const };
    // ride.status === 'open'
  if (hasPending) return { label: 'Pending Requests', color: colors.warning, icon: 'time' as const };
  // Clarify accepting state for both roles
  return { label: 'Accepting requests', color: colors.warning, icon: 'people-circle' as const };
  })() : null;

  const seatsChip = ride ? (
    ride.seatsLeft > 0
      ? <Tag label={`${ride.seatsLeft} seat${ride.seatsLeft>1?'s':''} left`} color={colors.success} icon="people" />
      : <Tag label="Full" color={colors.textSecondary} icon="close-circle" tone="outline" />
  ) : null;

  const estText = ride && typeof ride.distanceKm === 'number'
    ? (() => {
        const km = ride.distanceKm;
        const mins = Math.round((km / 45) * 60);
        const eta = new Date(new Date(ride.dateISO).getTime() + mins * 60000);
        return `${km} km • ~${mins} min • ETA ${eta.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}`;
      })()
    : '';

  const policyText = ride?.policy ? (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
      <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
        <Text style={{ fontWeight: '800', color: colors.textSecondary }}>{ride.policy.waitMins} min wait</Text>
      </View>
      <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
        <Text style={{ fontWeight: '800', color: colors.textSecondary }}>Cancel {ride.policy.cancelHrs}h</Text>
      </View>
      <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
        <Text style={{ fontWeight: '800', color: colors.textSecondary }}>{ride.policy.luggage ? 'Luggage ✓' : 'No luggage'}</Text>
      </View>
      {typeof ride.policy.music !== 'undefined' && (
        <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
          <Text style={{ fontWeight: '800', color: colors.textSecondary }}>{ride.policy.music ? 'Music ok' : 'No music'}</Text>
        </View>
      )}
      {ride.policy.talkative && (
        <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
          <Text style={{ fontWeight: '800', color: colors.textSecondary }}>{ride.policy.talkative === 'quiet' ? 'Quiet ride' : 'Chatty'}</Text>
        </View>
      )}
    </View>
  ) : null;

  const prefillAndGoToEdit = () => {
    if (!ride) return;
    // Map origin/destination strings to DEMO_PLACES entries when possible
    const from = DEMO_PLACES.find(p => p.name.toLowerCase() === ride.origin.toLowerCase());
    const to = DEMO_PLACES.find(p => p.name.toLowerCase() === ride.destination.toLowerCase());
    const when = new Date(ride.dateISO);
    resetDraft();
    setDraft({
      from: (from as any) || undefined,
      to: (to as any) || undefined,
      when,
      seats: ride.seatsTotal,
      price: ride.price,
      policy: ride.policy as any,
    });
    router.push(`/(tabs)/create?edit=${ride.id}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: ride ? `${ride.origin} → ${ride.destination}` : 'Ride',
          headerTitle: '',
          headerLeft: () => (
            <Pressable
              onPress={() => {
                if (from === 'trips') router.replace('/(tabs)/trips');
                else if (from === 'home') router.replace('/(tabs)');
                else if (from === 'results') router.replace('/(tabs)/results');
                else router.back();
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 999,
                backgroundColor: colors.surface,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
              }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
              <Text style={{ marginLeft: 4, fontSize: 16, fontWeight: '700', color: colors.text }}>Back</Text>
            </Pressable>
          ),
          headerRight: () => {
            const isDriver = role === 'driver';
            return (
              <View style={{ flexDirection: 'row', padding: 4, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface }}>
                {(['passenger','driver'] as const).map(v => {
                  const active = role === v;
                  return (
                    <Pressable
                      key={v}
                      onPress={() => useStore.getState().setRole(v)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 10, backgroundColor: active ? (colors.primary + '18') : 'transparent' }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Ionicons name={v === 'driver' ? 'car-sport' : 'person'} size={14} color={active ? colors.primary : colors.textSecondary} />
                        <Text style={{ marginLeft: 6, fontWeight: '800', color: active ? colors.primary : colors.textSecondary }}>{v === 'driver' ? 'Driver' : 'Passenger'}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            );
          },
        }}
      />

      {!ride ? (
        <View style={{ flex: 1, paddingBottom: 16 + insets.bottom }}>
          <Text style={{ color: colors.textSecondary }}>Ride not found.</Text>
        </View>
      ) : (
        <>
          <ScrollView
            style={{ flex: 1 }}
            // Ensure content clears the sticky footer + custom tab bar to avoid overlap with trailing text
            contentContainerStyle={{ padding: 16, paddingBottom: bottomContentPadding(insets, 160) }}
            contentInsetAdjustmentBehavior="automatic"
            showsVerticalScrollIndicator={false}
          >
            {/* Hero */}
            <MotiView
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'spring', damping: 16, stiffness: 140 }}
              style={{ marginBottom: 12 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>
                      {ride.origin} → {ride.destination}
                    </Text>
                    <View style={{ width: 8 }} />
                    {/* Inline role chip */}
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 999,
                        backgroundColor: (role === 'driver' ? colors.warning : colors.primary) + '18',
                        borderWidth: StyleSheet.hairlineWidth,
                        borderColor: (role === 'driver' ? colors.warning : colors.primary) + '40',
                      }}
                    >
                      <Ionicons
                        name={role === 'driver' ? 'shield-checkmark' : 'person-add'}
                        size={12}
                        color={role === 'driver' ? colors.warning : colors.primary}
                      />
                      <Text style={{ marginLeft: 6, fontSize: 12, fontWeight: '800', color: role === 'driver' ? colors.warning : colors.primary }}>
                        {role === 'driver' ? "Driver view" : "Passenger view"}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <Ionicons name="calendar" size={14} color={colors.textSecondary} />
                    <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{dateText}</Text>
                  </View>
                </View>
                <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: accent }}>
                  <Text style={{ color: isDark ? '#fff' : '#000', fontWeight: '900' }}>${ride.price}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginTop: 10 }}>
                {/* Seats chip */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {seatsChip}
                </View>
                {/* Status pill */}
                {statusMeta ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: statusMeta.color + '20',
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: statusMeta.color + '40',
                    }}
                  >
                    <Ionicons name={statusMeta.icon} size={14} color={statusMeta.color as any} />
                    <Text style={{ fontWeight: '800', color: statusMeta.color }}>{statusMeta.label}</Text>
                  </View>
                ) : null}
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexShrink: 1, flexWrap: 'wrap' }}>
                  <Ionicons name="person" size={16} color={colors.textSecondary} />
                  <Text style={{ color: colors.textSecondary, fontWeight: '600' }} numberOfLines={1}>
                    {ride.driver.name}
                  </Text>
                  {ride.driver.verified && (
                    <Tag label="Verified" color={colors.success} icon="shield-checkmark" size="sm" />
                  )}
                </View>
                {(ride.passengers && ride.passengers.length > 0) && (
                  <View style={{ flexDirection: 'row', marginLeft: 'auto', flexShrink: 0 }}>
                    {ride.passengers.slice(0,2).map((p, idx) => (
                      <View key={p.id} style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primary + '30', alignItems: 'center', justifyContent: 'center', marginLeft: idx===0?0:-8 }}>
                        <Text style={{ fontSize: 12, fontWeight: '800', color: colors.text }}>{p.name.charAt(0)}</Text>
                      </View>
                    ))}
                    {ride.seatsLeft > 0 && ride.seatsTotal && (ride.passengers?.length || 0) < ride.seatsTotal && (
                      <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginLeft: -8 }}>
                        <Ionicons name="person-add" size={12} color={colors.textSecondary} />
                      </View>
                    )}
                  </View>
                )}
              </View>
              {role === 'driver' && (
                <View style={{ marginTop: 10, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.warning + '20', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.warning + '40' }}>
                  <Text style={{ color: colors.warning, fontWeight: '800' }}>You're the driver for this ride</Text>
                </View>
              )}
            </MotiView>

            {/* Status stepper */}
            {ride.status !== 'open' && (
              <Card style={{ marginBottom: 12, paddingVertical: 12, paddingHorizontal: 12 }}>
                {(() => {
                  const labels = ['Requested', 'Confirmed', 'On the way', 'Completed'];
                  const activeIdx = ride.status === 'matched' ? 1 : ride.status === 'enroute' ? 2 : ride.status === 'completed' ? 3 : 0;
                  const baseColor = colors.border;
                  const progressPercent = `${(activeIdx / 3) * 100}%` as any;
                  return (
                    <View style={{ position: 'relative', paddingHorizontal: 6, paddingVertical: 2 }}>
                      <View style={{ position: 'absolute', left: 6, right: 6, top: 14, height: 3, backgroundColor: baseColor }} />
                      <View style={{ position: 'absolute', left: 6, width: progressPercent, top: 14, height: 3, backgroundColor: colors.primary }} />
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        {labels.map((label, idx) => {
                          const active = idx <= activeIdx;
                          return (
                            <View key={label} style={{ alignItems: 'center', flexBasis: '25%', maxWidth: '25%' }}>
                              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: active ? colors.primary : baseColor }} />
                              <Text style={{ fontSize: 11, marginTop: 6, color: active ? colors.text : colors.textSecondary, textAlign: 'center', maxWidth: 80 }} numberOfLines={1}>
                                {label}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  );
                })()}
              </Card>
            )}

            {/* Route Map (expandable) */}
            <SectionHeader title="Route" />
            <Card style={{ padding: 0, overflow: 'hidden', marginBottom: 8 }}>
              {(() => {
                const fromLat = typeof ride.originLat === 'number' ? ride.originLat : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.origin.toLowerCase())?.lat;
                const fromLng = typeof ride.originLng === 'number' ? ride.originLng : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.origin.toLowerCase())?.lng;
                const toLat = typeof ride.destLat === 'number' ? ride.destLat : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.destination.toLowerCase())?.lat;
                const toLng = typeof ride.destLng === 'number' ? ride.destLng : DEMO_PLACES.find(p => p.name.toLowerCase() === ride.destination.toLowerCase())?.lng;
                if (typeof fromLat === 'number' && typeof fromLng === 'number' && typeof toLat === 'number' && typeof toLng === 'number') {
                  const latDelta = Math.max(Math.abs(fromLat - toLat) * 3, 0.05);
                  const lngDelta = Math.max(Math.abs(fromLng - toLng) * 3, 0.05);
                  return (
                    <View style={{ height: mapExpanded ? 260 : 160, borderRadius: 16, overflow: 'hidden' }}>
                      <MapView
                        provider={PROVIDER_DEFAULT}
                        scrollEnabled={false}
                        zoomEnabled={false}
                        rotateEnabled={false}
                        pitchEnabled={false}
                        style={{ flex: 1 }}
                        initialRegion={{
                          latitude: (fromLat + toLat) / 2,
                          longitude: (fromLng + toLng) / 2,
                          latitudeDelta: latDelta,
                          longitudeDelta: lngDelta,
                        }}
                        onMapReady={() => setMapReady(true)}
                      >
                        <Marker coordinate={{ latitude: fromLat, longitude: fromLng }} title="Pickup" description={ride.origin} />
                        <Marker coordinate={{ latitude: toLat, longitude: toLng }} title="Dropoff" description={ride.destination} />
                        <Polyline
                          strokeWidth={3}
                          coordinates={[
                            { latitude: fromLat, longitude: fromLng },
                            { latitude: toLat, longitude: toLng },
                          ]}
                        />
                      </MapView>
                      {!mapReady && (
                        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#00000010' }} />
                      )}
                    </View>
                  );
                }
                // Fallback placeholder
                return (
                  <View style={{ height: 180, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
                    <Ionicons name="map" size={16} color={colors.textSecondary} />
                    <Text style={{ color: colors.textSecondary, fontWeight: '700', marginTop: 6 }}>Map preview unavailable</Text>
                  </View>
                );
              })()}
            </Card>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              <Pressable onPress={() => setMapExpanded(v => !v)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
                <Text style={{ color: colors.text, fontWeight: '700' }}>{mapExpanded ? 'Collapse map' : 'Expand map'}</Text>
              </Pressable>
              <Pressable onPress={() => openDirections(ride.origin, ride.destination)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.primary }}>
                <Text style={{ color: '#fff', fontWeight: '800' }}>Open in Maps</Text>
              </Pressable>
            </View>

            {/* Driver card (slightly elevated) */}
            <SectionHeader title="Driver" />
            <Card style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>
                    {ride.driver.name.charAt(0)}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: colors.text }}>{ride.driver.name}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Ionicons name="star" size={14} color="#fbbf24" />
                    <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{ride.driver.rating} rating</Text>
                    {ride.driver.verified && (
                      <Tag label="Verified" color={colors.success} icon="shield-checkmark" />
                    )}
                  </View>
                  {/* Vehicle and trips offered */}
                  {ride.vehicle ? (
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 6 }}>
                      <Ionicons name="car" size={14} color={colors.textSecondary} />
                      <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>
                        {ride.vehicle.make} {ride.vehicle.model} • {ride.vehicle.color}
                      </Text>
                    </View>
                  ) : null}
                  <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 4 }}>
                    <Ionicons name="briefcase" size={14} color={colors.textSecondary} />
                    <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>
                      {driverTrips} {driverTrips === 1 ? 'ride' : 'rides'} offered
                    </Text>
                  </View>
                </View>
                <Button label="Contact" onPress={() => setContactUser({ name: ride.driver.name })} />
              </View>
            </Card>

            {/* Role-specific sections */}
            {role === 'driver' ? (
              <>
                {/* Management buttons moved to sticky footer to avoid duplication */}

                {/* Pending requests (driver) */}
                {Array.isArray(ride.pendingRequests) && ride.pendingRequests.length > 0 && (
                  <>
                    <SectionHeader title="Pending requests" />
                    <Card style={{ marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <Ionicons name="time" size={16} color={colors.warning} />
                      <Text style={{ fontWeight: '800', color: colors.text }}>Pending Requests</Text>
                      <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.warning + '20' }}>
                        <Text style={{ color: colors.warning, fontWeight: '800', fontSize: 12 }}>{ride.pendingRequests.length}</Text>
                      </View>
                      <View style={{ flex: 1 }} />
                      <Button label="View all" onPress={() => router.push(`/(tabs)/passengers/${ride.id}`)} variant="ghost" size="sm" />
                    </View>
                    {ride.pendingRequests.slice(0, 3).map(p => (
                      <View key={p.id} style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingVertical:8 }}>
                        <View>
                          <Text style={{ fontWeight:'700', color: colors.text }}>{p.name}</Text>
                          <View style={{ flexDirection:'row', alignItems:'center', gap:6 }}>
                            <Ionicons name="star" size={14} color="#fbbf24" />
                            <Text style={{ color: colors.textSecondary, fontWeight:'600' }}>{p.rating} rating</Text>
                          </View>
                        </View>
                        <View style={{ flexDirection:'row', gap:8 }}>
                          <Button label="Deny" size="sm" variant="outline" onPress={() => denyRequest(ride.id as any, p.id as any)} />
                          <Button label="Approve" size="sm" onPress={() => approveRequest(ride.id as any, p.id as any)} textColor="#fff" style={{ backgroundColor: colors.success }} />
                        </View>
                      </View>
                    ))}
                    {ride.pendingRequests.length > 3 && (
                      <Text style={{ color: colors.textSecondary, marginTop: 4 }}>And {ride.pendingRequests.length - 3} more…</Text>
                    )}
                    </Card>
                  </>
                )}

                {/* Earnings preview */}
                <SectionHeader title="Earnings" />
                <Card style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                    <Text style={{ color: colors.textSecondary }}>Earnings preview</Text>
                    <Text style={{ fontWeight:'800', color: colors.text }}>
                      ${ride.price} × {Math.max(0, ride.seatsTotal - ride.seatsLeft)} = ${ride.price * Math.max(0, ride.seatsTotal - ride.seatsLeft)}
                    </Text>
                  </View>
                </Card>

                {/* Passengers */}
                <SectionHeader title="Passengers" />
                <Card>
                  <View style={{ marginBottom: 6 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="people" size={18} color={colors.primary} />
                      <Text style={{ fontWeight: '800', color: colors.text }}>
                        Passengers
                      </Text>
                      <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.primary + '18', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.primary + '40' }}>
                        <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>
                          {(ride.passengers || []).length}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }} />
                      <Button label="View all" onPress={() => router.push(`/(tabs)/passengers/${ride.id}`)} variant="ghost" size="sm" />
                    </View>
                    <Text style={{ color: colors.textSecondary, marginTop: 6, fontSize: 12 }}>
                      Confirmed passengers • {Math.max(0, (ride.seatsTotal || 0) - (ride.seatsLeft || 0))}/{ride.seatsTotal} seats
                    </Text>
                  </View>
                  {ride.seatsLeft === ride.seatsTotal ? (
                    <Text style={{ color: colors.textSecondary }}>No passengers yet.</Text>
                  ) : (
                    <>
                      {(ride.passengers || []).slice(0, 3).map(p => (
                        <View key={p.id} style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingVertical:8 }}>
                          <View>
                            <Text style={{ fontWeight:'700', color: colors.text }}>{p.name}</Text>
                            <View style={{ flexDirection:'row', alignItems:'center', gap:6 }}>
                              <Ionicons name="star" size={14} color="#fbbf24" />
                              <Text style={{ color: colors.textSecondary, fontWeight:'600' }}>{p.rating} rating</Text>
                            </View>
                          </View>
                          <View style={{ flexDirection:'row', gap:8 }}>
                            {p.phone && (
                              <Button label="Contact" size="sm" variant="outline" onPress={() => setContactUser({ name: p.name, phone: p.phone })} />
                            )}
                            <Pressable
                              onPress={() => {
                                showWarningToast('Remove this passenger from the ride?', () => {
                                  const rideId = ride.id as any;
                                  const userId = p.id as any;
                                  removePassenger(rideId, userId);
                                  showUndoToast({
                                    type: 'CANCEL_RIDE',
                                    label: 'Passenger removed',
                                    data: { rideId, userId },
                                    undoFn: () => {
                                      const state = useStore.getState();
                                      const latest = state.rides.find(r => r.id === rideId);
                                      if (!latest) return;
                                      const seatsLeft = Math.max(0, (latest.seatsLeft || 0) - 1);
                                      state.updateRide(rideId, { passengers: [...(latest.passengers || []), p], seatsLeft });
                                    }
                                  }, 8000);
                                });
                              }}
                              style={{ paddingVertical:8, paddingHorizontal:12, borderRadius:10, backgroundColor: '#ef4444' }}
                            >
                              <Text style={{ color: '#fff', fontWeight:'800' }}>Remove</Text>
                            </Pressable>
                          </View>
                        </View>
                      ))}
                      {(ride.passengers || []).length > 3 && (
                        <Text style={{ color: colors.textSecondary, marginTop: 4 }}>And { (ride.passengers || []).length - 3 } more…</Text>
                      )}
                    </>
                  )}
                </Card>
              </>
            ) : (
              <>
                {/* Route meta */}
                {estText ? (
                  <>
                    <SectionHeader title="Trip details" />
                    <Card style={{ marginBottom: 12 }}>
                    <View style={{ flexDirection:'row', alignItems:'center', gap:8 }}>
                      <Ionicons name="navigate" size={16} color={colors.primary} />
                      <Text style={{ color: colors.text, fontWeight: '800' }}>{estText}</Text>
                    </View>
                    {policyText}
                    </Card>
                  </>
                ) : null}
                {/* Cancellation info */}
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                  {ride?.policy ? `Free cancellation up to ${ride.policy.cancelHrs} hours before departure.` : 'Free cancellation up to 2 hours before departure.'} Refunds processed within 3–5 days.
                </Text>
              </>
            )}
          </ScrollView>

          {/* Sticky bottom action bar (tactile toolbar) */}
          <StickyFooter>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
                shadowColor: '#000',
                shadowOpacity: 0.08,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 2 },
              }}
            >
              {role === 'driver' ? (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {ride.status === 'completed' ? (
                    <>
                      <Button label="View Summary" variant="outline" onPress={() => router.push(`/tripsummary/${ride.id}` as any)} style={{ flex: 1, height: 52 }} />
                      <Button label="Rate Passengers" variant="ghost" onPress={() => setRatingsOpen(true)} style={{ flex: 1, height: 52 }} />
                    </>
                  ) : ride.status === 'enroute' ? (
                    <>
                      <Button label="Message" variant="outline" onPress={() => router.push(`/chat/${ride.id}` as any)} style={{ flex: 1, height: 52 }} />
                      <Button label="Mark Completed" onPress={() => { markRideCompleted(ride.id as any); router.push(`/posttrip/${ride.id}` as any); }} style={{ flex: 1, height: 52 }} />
                    </>
                  ) : (
                    <>
                      <Pressable onPress={prefillAndGoToEdit} style={{ flex: 1, height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}>
                        <Ionicons name="create" size={16} color={colors.primary} />
                        <Text style={{ marginLeft: 8, color: colors.primary, fontWeight: '800' }}>Edit Ride</Text>
                      </Pressable>
                      {(ride.pendingRequests?.length || 0) > 0 && (
                        <Pressable onPress={() => router.push(`/(tabs)/passengers/${ride.id}`)} style={{ flex: 1, height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}>
                          <Ionicons name="people" size={16} color={colors.primary} />
                          <Text style={{ marginLeft: 8, color: colors.primary, fontWeight: '800' }}>View Requests</Text>
                        </Pressable>
                      )}
                      {ride.status === 'matched' && (
                        <Pressable
                          onPress={() => {
                            markRideStarted(ride.id as any);
                            setSuccessSheet({ title: 'Trip started', message: 'Have a great ride!', cta: { label: 'View trips', to: '/(tabs)/trips' } });
                          }}
                          style={{ flex: 1, height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', backgroundColor: '#FACC15', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }}
                          accessibilityLabel="Start Trip"
                        >
                          <Ionicons name="car" size={16} color={'#000'} />
                          <Text style={{ marginLeft: 8, color: '#000', fontWeight: '800' }}>Start Trip</Text>
                        </Pressable>
                      )}
                      {/* End Trip handled in enroute branch above */}
                    </>
                  )}
                </View>
              ) : (
                <View style={{ gap: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Button
                      label={reminderOn ? 'Reminder on' : 'Set Reminder'}
                      variant="outline"
                      onPress={async () => {
                        const ok = await scheduleReminder(ride.dateISO, 'Ride starting soon', `${ride.origin} → ${ride.destination}`, 15);
                        if (ok) {
                          setReminderOn(true);
                          showToast({ type: 'success', title: 'Reminder set', message: 'We will remind you 15 minutes before.' });
                        } else {
                          showToast({ type: 'error', title: 'Reminder failed', message: 'Could not schedule reminder.' });
                        }
                      }}
                      style={{ flex: 1, height: 44 }}
                    />
                    <Pressable
                      onPress={() => shareRide({ id: ride.id as any, origin: ride.origin, destination: ride.destination, dateISO: ride.dateISO, price: ride.price, seatsLeft: ride.seatsLeft })}
                      style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}
                      accessibilityLabel="Share ride"
                    >
                      <Ionicons name="share-social" size={18} color={colors.text} />
                    </Pressable>
                  </View>
                  {(() => {
                    const amDriver = ride.driver.id === profile.id;
                    const amPassenger = (ride.passengers || []).some(p => p.id === profile.id);
                    const req = (useStore.getState().myRequests || ({} as any))[ride.id as any];
                    const haveRequest = req === 'requested' || req === 'matched';
                    const showJoin = !amDriver && !amPassenger && !haveRequest && ride.status !== 'cancelled' && ride.status !== 'completed' && ride.seatsLeft > 0;
                    const showMessage = !amDriver && (amPassenger || haveRequest);
                    const showPostTrip = amPassenger && ride.status === 'completed';
                    return (
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        {showMessage && (
                          <Button
                            label="Message Driver"
                            variant="ghost"
                            onPress={() => router.push(`/chat/${ride.id}` as any)}
                            style={{ flex: 1, height: 52, borderRadius: 12, backgroundColor: colors.surface }}
                          />
                        )}
                        {showPostTrip && (
                          <Button
                            label="Pay & Rate"
                            onPress={() => router.push(`/posttrip/${ride.id}` as any)}
                            style={{ flex: 1, height: 52, borderRadius: 12, backgroundColor: colors.surface }}
                          />
                        )}
                        {showPostTrip && (
                          <Button
                            label="View Summary"
                            variant="outline"
                            onPress={() => router.push(`/tripsummary/${ride.id}` as any)}
                            style={{ flex: 1, height: 52, borderRadius: 12 }}
                          />
                        )}
                        {showJoin && (
                          <Button
                            label={`Join Ride — $${ride.price}`}
                            textColor={isDark ? '#fff' : '#000'}
                            onPress={() => {
                              if (ride.driver.id === profile.id) {
                                showToast({ type: 'error', title: "Can't join", message: "You can't book your own ride." });
                                return;
                              }
                              if (ride.seatsLeft <= 0) {
                                showToast({ type: 'error', title: 'No seats available', message: 'This ride is currently full.' });
                                return;
                              }
                              if (ride.status === 'cancelled') {
                                showToast({ type: 'error', title: 'Ride cancelled', message: 'This ride is no longer available.' });
                                return;
                              }
                              if (ride.status === 'completed') {
                                showToast({ type: 'error', title: 'Ride completed', message: 'This ride has already finished.' });
                                return;
                              }
                              setSeatCount(1);
                              setSeatPickerOpen(true);
                            }}
                            style={{ flex: 1, height: 52, borderRadius: 12 }}
                            accessibilityLabel={`Join ride for $${ride.price}`}
                          />
                        )}
                      </View>
                    );
                  })()}
                </View>
              )}
            </View>
          </StickyFooter>

          {/* Driver summary */}
          <BottomSheet visible={summaryOpen} onClose={() => setSummaryOpen(false)} title="Ride Summary">
            {ride && (
              <View style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.textSecondary }}>Route</Text>
                  <Text style={{ fontWeight: '800', color: colors.text }}>{ride.origin} → {ride.destination}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.textSecondary }}>Seats filled</Text>
                  <Text style={{ fontWeight: '800', color: colors.text }}>{Math.max(0, (ride.seatsTotal||0) - (ride.seatsLeft||0))}/{ride.seatsTotal}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.textSecondary }}>Earnings</Text>
                  <Text style={{ fontWeight: '800', color: colors.text }}>${ride.price * Math.max(0, (ride.seatsTotal||0) - (ride.seatsLeft||0))}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Button label="Share" variant="outline" onPress={() => shareRide({ id: ride.id as any, origin: ride.origin, destination: ride.destination, dateISO: ride.dateISO, price: ride.price, seatsLeft: ride.seatsLeft })} />
                  <Button label="View trips" onPress={() => { setSummaryOpen(false); router.push('/(tabs)/trips'); }} />
                </View>
              </View>
            )}
          </BottomSheet>

          {/* Ratings sheet (driver rates passengers) */}
          <BottomSheet visible={ratingsOpen} onClose={() => setRatingsOpen(false)} title="Rate Passengers">
            {ride && (
              <View style={{ gap: 12 }}>
                {(ride.passengers || []).length === 0 && (
                  <Text style={{ color: colors.textSecondary }}>No passengers to rate.</Text>
                )}
                {(ride.passengers || []).map(p => {
                  const current = (passengerRatings?.[ride.id as any] || {})[p.id as any] || 0;
                  return (
                    <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ color: colors.text, fontWeight: '700' }}>{p.name}</Text>
                      <View style={{ flexDirection: 'row' }}>
                        {[1,2,3,4,5].map(star => (
                          <Pressable key={star} onPress={() => ratePassenger(ride.id as any, p.id as any, star)} style={{ padding: 6 }} accessibilityLabel={`Rate ${p.name} ${star} star${star===1?'':'s'}`}>
                            <Ionicons name={star <= current ? 'star' : 'star-outline'} size={18} color={star <= current ? colors.primary : colors.textSecondary} />
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  );
                })}
                {(ride.passengers || []).length > 0 && (
                  <Button label="Submit Ratings" onPress={() => { setRatingsOpen(false); showToast({ type: 'success', title: 'Thanks!', message: 'Ratings submitted.' }); }} />
                )}
              </View>
            )}
          </BottomSheet>

          {/* Contact bottom sheet */}
          <BottomSheet
            visible={!!contactUser}
            onClose={() => setContactUser(null)}
            title={contactUser ? `Contact ${contactUser.name}` : undefined}
          >
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable
                onPress={() => { if (contactUser?.phone) Linking.openURL(`sms:${contactUser.phone}`); setContactUser(null); }}
                style={{ flex: 1, padding: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, alignItems: 'center' }}
              >
                <Text style={{ fontWeight: '800', color: colors.text }}>Text</Text>
              </Pressable>
              <Pressable
                onPress={() => { if (contactUser?.phone) Linking.openURL(`tel:${contactUser.phone}`); setContactUser(null); }}
                style={{ flex: 1, padding: 12, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' }}
              >
                <Text style={{ fontWeight: '800', color: '#fff' }}>Call</Text>
              </Pressable>
            </View>
          </BottomSheet>

          {/* Seat picker (simple confirm for demo) */}
          <BottomSheet
            visible={seatPickerOpen}
            onClose={() => setSeatPickerOpen(false)}
            title="Request seats"
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: colors.textSecondary }}>How many seats would you like to request?</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Pressable onPress={() => setSeatCount(v => Math.max(1, v - 1))} style={{ padding: 10, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
                  <Ionicons name="remove" size={18} color={colors.text} />
                </Pressable>
                <Text style={{ fontSize: 18, fontWeight: '900', color: colors.text }}>{seatCount}</Text>
                <Pressable onPress={() => setSeatCount(v => Math.min(ride.seatsLeft, v + 1))} style={{ padding: 10, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
                  <Ionicons name="add" size={18} color={colors.text} />
                </Pressable>
              </View>
              <Button
                label={`Send request — $${ride.price * seatCount}`}
                onPress={() => {
                  requestSeat(ride.id as any);
                  setSeatPickerOpen(false);
                  showToast({ type: 'success', title: 'Request sent', message: 'The driver will be notified.' });
                }}
              />
            </View>
          </BottomSheet>
        </>
      )}
    </View>
  );
}
