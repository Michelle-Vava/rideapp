// app/(tabs)/trips.tsx
import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { AppHeader } from '../../components/ui/AppHeader';
import { Button, Card } from '../../components/ui';
import { MapSnapshot } from '../../components/ui/MapSnapshot';
import { SectionHeader } from '../../components/SectionHeader';
import { BottomSheet } from '../../components/ui/BottomSheet';

import { useTheme } from '../../hooks/useTheme';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';
import { buildStaticMapURL, buildStaticMapURLFromCoords } from '../../lib/staticMap';
import { copyRideICS } from '../../lib/calendar';
import { openDirections } from '../../lib/deeplinks';
import { computeTripCounts } from '../../lib/tripMetrics';
import { useStore } from '../../store';
import type { Ride } from '../../types/models';
import { EmptyState } from '../../components/ui/EmptyState';

type ViewRole = 'driver' | 'passenger';
type SimpleTab = 'requests' | 'active' | 'past';
type PastSubTab = 'history' | 'summary';

function formatDate(dateISO: string) {
  const date = new Date(dateISO);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date.toDateString() === now.toDateString()) return `Today, ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  if (date.toDateString() === tomorrow.toDateString()) return `Tomorrow, ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function TripsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, theme } = useTheme();
  const { rides, myRequests, profile, notifications, setLastTripsTab, lastTripsTabByRole, lastRoleByScreen, setLastRoleForScreen, updateRide, cancelRequest, advanceStatus } = useStore();

  // Local view-role toggle (doesn't change global role)
  const [viewRole, setViewRole] = useState<ViewRole>('passenger');
  const [selectedTab, setSelectedTab] = useState<SimpleTab>('active');
  const [showSkeleton, setShowSkeleton] = useState(false);
  // Swipe actions removed per request
  const [segWidth, setSegWidth] = useState(0);
  const [tabSegWidth, setTabSegWidth] = useState(0);
  const [pastSubTab, setPastSubTab] = useState<PastSubTab>('history');

  // Long-press sheet
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTrip, setSheetTrip] = useState<Ride | null>(null);

  // Helpers to map legacy tabs <-> new simple tabs
  const legacyToNew = (role: ViewRole, legacy: string): SimpleTab => {
    if (role === 'driver') {
      if (legacy === 'requests') return 'requests';
      if (legacy === 'completed') return 'past';
      // 'upcoming' | 'ongoing' -> 'active'
      return 'active';
    } else {
      if (legacy === 'pending') return 'requests';
      if (legacy === 'completed') return 'past';
      // 'upcoming' | 'ongoing' -> 'active'
      return 'active';
    }
  };
  const newToLegacy = (role: ViewRole, tab: SimpleTab): string => {
    if (role === 'driver') {
      if (tab === 'requests') return 'requests';
      if (tab === 'past') return 'completed';
      return 'upcoming'; // for 'active'
    } else {
      if (tab === 'requests') return 'pending';
      if (tab === 'past') return 'completed';
      return 'upcoming'; // for 'active'
    }
  };

  // Initial defaults from persisted role/tab
  useEffect(() => {
    const defaultRole: ViewRole = (lastRoleByScreen?.trips as ViewRole) || 'passenger';
    setViewRole(defaultRole);
    const legacy = defaultRole === 'driver' ? (lastTripsTabByRole?.driver || 'requests') : (lastTripsTabByRole?.passenger || 'pending');
    setSelectedTab(legacyToNew(defaultRole, legacy));
  }, []);

  // When role changes, restore last tab for that role and persist role choice for screen
  useEffect(() => {
    if (!viewRole) return;
    const legacy = viewRole === 'driver' ? (lastTripsTabByRole?.driver || 'requests') : (lastTripsTabByRole?.passenger || 'pending');
    setSelectedTab(legacyToNew(viewRole, legacy));
    setLastRoleForScreen('trips', viewRole);
  }, [viewRole]);

  // Persist tab changes back using legacy-compatible mapping
  useEffect(() => {
    if (!viewRole || !selectedTab) return;
    const legacy = newToLegacy(viewRole, selectedTab);
    setLastTripsTab(viewRole, legacy as any);
  }, [selectedTab]);

  useEffect(() => {
    setShowSkeleton(true);
    const t = setTimeout(() => setShowSkeleton(false), 350);
    return () => clearTimeout(t);
  }, [selectedTab, viewRole]);

  // Swipe hint behavior removed

  const counts = useMemo(() => computeTripCounts(rides, myRequests as any, profile.id), [rides, myRequests, profile.id]);

  // Filter data based on role + tab
  const data = useMemo(() => {
    const me = profile.id;
    if (viewRole === 'driver') {
      const mine = rides.filter(r => r.driver.id === me);
      if (selectedTab === 'requests') return mine.filter(r => (r.pendingRequests?.length || 0) > 0 && (r.status === 'open' || r.status === 'matched'));
      if (selectedTab === 'active') return mine.filter(r => ['open', 'matched', 'enroute'].includes(r.status));
      return mine.filter(r => ['completed', 'cancelled'].includes(r.status));
    } else {
      const related = rides.filter(r => myRequests[r.id as any] || (r.passengers || []).some(p => p.id === me));
      if (selectedTab === 'requests') return related.filter(r => myRequests[r.id as any] === 'requested');
      if (selectedTab === 'active') return related.filter(r => myRequests[r.id as any] !== 'requested' && ['matched', 'enroute'].includes(r.status));
      return related.filter(r => ['completed', 'cancelled'].includes(r.status));
    }
  }, [rides, myRequests, profile.id, selectedTab, viewRole]);

  const roleTotal = viewRole === 'driver' ? counts.driver.total : counts.passenger.total;
  const tabCounts = useMemo(() => {
    if (viewRole === 'driver') {
      return {
        requests: counts.driver.requests,
        active: counts.driver.upcoming + counts.driver.ongoing,
        past: counts.driver.completed,
      };
    }
    return {
      requests: counts.passenger.pending,
      active: counts.passenger.upcoming + counts.passenger.ongoing,
      past: counts.passenger.completed,
    };
  }, [counts, viewRole]);
  const currentTabCount = data.length;

  // Aggregate summary for Past tab
  const pastSummary = useMemo(() => {
    if (selectedTab !== 'past') return null as any;
    const completed = data.filter((r: Ride) => r.status === 'completed');
    const cancelled = data.filter((r: Ride) => r.status === 'cancelled');
    const seats = (r: Ride) => Math.max(0, (r.seatsTotal || 0) - (r.seatsLeft || 0));
    if (viewRole === 'driver') {
      const earnings = completed.reduce((sum: number, r: Ride) => sum + seats(r) * (r.price || 0), 0);
      const trips = completed.length;
      const cancels = cancelled.length;
      return { label: 'Earnings', value: `$${earnings.toFixed(0)}`, sub: `${trips} trip${trips===1?'':'s'} • ${cancels} cancelled` };
    } else {
      // Passenger: sum of totals paid (approx: price per seat + 10% fee, 1 seat assumed if unknown)
      const paid = completed.reduce((sum: number, r: Ride) => sum + (r.price || 0) * 1 * 1.1, 0);
      const trips = completed.length;
      const cancels = cancelled.length;
      return { label: 'Payments', value: `$${paid.toFixed(0)}`, sub: `${trips} trip${trips===1?'':'s'} • ${cancels} cancelled` };
    }
  }, [data, selectedTab, viewRole]);

  const onPressTrip = (trip: Ride) => {
    if (selectedTab === 'past') {
      router.push(`/tripsummary/${trip.id}`);
    } else {
      router.push(`/(tabs)/ride/${trip.id}?from=trips&role=${viewRole}`);
    }
  };

  const onLongPressTrip = async (trip: Ride) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSheetTrip(trip);
    setSheetOpen(true);
  };

  const renderTab = (key: SimpleTab, label: string) => {
    const active = selectedTab === key;
    return (
      <Pressable
        key={key}
        onPress={() => setSelectedTab(key)}
        style={[styles.tab, { backgroundColor: active ? (colors.primary + '18') : 'transparent', borderColor: colors.border }]}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
      >
        <Text style={{ color: active ? colors.primary : colors.textSecondary, fontWeight: '800' }}>{label}</Text>
      </Pressable>
    );
  };

  const renderTripCard = (trip: Ride, index: number) => {
    const isDriver = trip.driver.id === profile.id;
    const requestStatus = myRequests[trip.id as any];
    const from = typeof trip.originLat === 'number' && typeof trip.originLng === 'number' ? { lat: trip.originLat!, lng: trip.originLng! } : null;
    const to = typeof trip.destLat === 'number' && typeof trip.destLng === 'number' ? { lat: trip.destLat!, lng: trip.destLng! } : null;
    const mapUri = from && to
      ? buildStaticMapURLFromCoords({ lat: from.lat, lng: from.lng }, { lat: to.lat, lng: to.lng }, 220, 140)
      : buildStaticMapURL(trip.origin, trip.destination, 220, 140);

    const statusText = (() => {
      if (requestStatus === 'requested') return 'Requested';
      switch (trip.status) {
        case 'open': return isDriver ? 'Accepting' : 'Pending';
        case 'matched': return 'Confirmed';
        case 'enroute': return 'On the way';
        case 'completed': return 'Completed';
        case 'cancelled': return 'Cancelled';
        default: return '—';
      }
    })();

    const statusIcon: keyof typeof Ionicons.glyphMap = (() => {
      if (requestStatus === 'requested') return 'hourglass';
      switch (trip.status) {
        case 'open': return isDriver ? 'person-add' : 'time-outline';
        case 'matched': return 'checkmark-circle';
        case 'enroute': return 'navigate';
        case 'completed': return 'flag';
        case 'cancelled': return 'close-circle';
        default: return 'ellipse-outline';
      }
    })();

    const statusBg = (() => {
      if (trip.status === 'cancelled') return (colors.error + '20') as any;
      if (trip.status === 'completed') return (colors.textSecondary + '20') as any;
      if (trip.status === 'enroute') return (colors.primary + '20') as any;
      if (trip.status === 'matched') return (colors.info || colors.primary) + '20' as any;
      // lighter yellow for requested/open/accepting
      if (requestStatus === 'requested' || trip.status === 'open') return '#FFF8E1' as any;
      return colors.surface;
    })();

    const statusBorder = (() => {
      if (trip.status === 'cancelled') return (colors.error + '40') as any;
      if (trip.status === 'completed') return colors.border;
      if (trip.status === 'enroute') return (colors.primary + '40') as any;
      if (trip.status === 'matched') return ((colors.info || colors.primary) + '40') as any;
      // softer border to match lighter yellow
      if (requestStatus === 'requested' || trip.status === 'open') return '#FDE7AA' as any;
      return colors.border;
    })();

    const canPassengerCancel = !isDriver && (requestStatus === 'requested' || trip.status === 'open');
    const canDriverCancel = isDriver && !['completed', 'cancelled'].includes(trip.status);

      // Swipe actions removed

    return (
      <MotiView key={trip.id} from={{ opacity: 0, translateY: 8 }} animate={{ opacity: 1, translateY: 0 }} transition={{ type: 'timing', duration: 220, delay: Math.min(index, 8) * 30 }}>
          <Pressable onPress={() => onPressTrip(trip)} onLongPress={() => onLongPressTrip(trip)}>
            <Card style={{
              marginHorizontal: 16,
              marginBottom: 12,
              padding: 12,
              backgroundColor: colors.surface,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.border,
              shadowColor: '#000',
              shadowOpacity: theme === 'dark' ? 0.15 : 0.06,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 3 },
              elevation: theme === 'dark' ? 2 : 1,
            }}>
              {/* Swipe hint removed */}
            {/* Role banner */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: (isDriver ? colors.warning : colors.primary) + '20', borderWidth: StyleSheet.hairlineWidth, borderColor: (isDriver ? colors.warning : colors.primary) + '40', flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name={isDriver ? 'car-sport' : 'person'} size={12} color={isDriver ? colors.warning : colors.primary} />
                <Text style={{ marginLeft: 6, fontWeight: '800', fontSize: 11, color: isDriver ? colors.warning : colors.primary }}>{isDriver ? 'Hosting' : 'Joined'}</Text>
              </View>
            </View>

            {/* Horizontal layout */}
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 112 }}>
                <View style={{ width: 112, height: 84, borderRadius: 12, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
                  <MapSnapshot uri={mapUri} height={84} borderRadius={12} placeholder="minimal" forceLocalPlaceholder />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }} numberOfLines={1}>
                      {trip.origin} → {trip.destination}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                      <Ionicons name="time-outline" size={12} color={colors.text} />
                      <Text style={{ fontSize: 12, color: colors.textSecondary, marginLeft: 6 }}>{formatDate(trip.dateISO)}</Text>
                    </View>
                  </View>
                  <View style={{ marginTop: 2, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, borderColor: statusBorder, backgroundColor: statusBg }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Ionicons name={statusIcon} size={12} color={colors.text} />
                      <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>{statusText}</Text>
                    </View>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="people" size={14} color={colors.text} />
                    <Text style={{ fontSize: 12, color: colors.textSecondary, marginLeft: 6 }}>{trip.seatsLeft} {trip.seatsLeft === 1 ? 'seat' : 'seats'} left</Text>
                  </View>
                  {typeof trip.distanceKm === 'number' && (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="location" size={14} color={colors.text} />
                      <Text style={{ fontSize: 12, color: colors.textSecondary, marginLeft: 6 }}>{trip.distanceKm}km</Text>
                    </View>
                  )}
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="pricetag" size={14} color={colors.text} />
                    <Text style={{ fontSize: 12, color: colors.textSecondary, marginLeft: 6 }}>${trip.price}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Requests/Passengers mini-row */}
            <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: 10 }} />
            {isDriver && (trip.pendingRequests?.length || 0) > 0 ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="people" size={14} color={colors.text} />
                  <Text style={{ fontSize: 12, color: colors.textSecondary, marginLeft: 6 }}>{trip.pendingRequests!.length} request{trip.pendingRequests!.length === 1 ? '' : 's'} pending</Text>
                </View>
                <Button label={`Review (${trip.pendingRequests!.length})`} size="sm" onPress={() => router.push(`/(tabs)/passengers/${trip.id}`)} />
              </View>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                {(trip.passengers || []).slice(0, 5).map((p, i) => {
                  const initial = (p?.name ?? '?').trim().charAt(0).toUpperCase();
                  return (
                    <View key={p?.id || i} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
                      <View style={{ width: 16, height: 16, borderRadius: 999, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                        <Text style={{ fontSize: 10, fontWeight: '800', color: colors.text }}>{initial}</Text>
                      </View>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: colors.text }}>{p?.name?.split(' ')[0] || 'Passenger'}</Text>
                    </View>
                  );
                })}
                {(trip.passengers?.length || 0) === 0 && <Text style={{ fontSize: 11, fontStyle: 'italic', color: colors.textSecondary }}>*No passengers joined yet*</Text>}
              </View>
            )}
            {/* Progress timeline (only for active-like states) */}
            {(() => {
              // Show timeline for 'active' scenarios
              const show = isDriver
                ? ['open', 'matched', 'enroute'].includes(trip.status)
                : (requestStatus === 'requested' || requestStatus === 'matched' || ['matched', 'enroute'].includes(trip.status));
              if (!show) return null;

              const labels = ['Requested', 'Confirmed', 'On the way', 'Completed'];
              let activeIdx = 0;
              if (!isDriver && requestStatus === 'requested') activeIdx = 0;
              else if ((isDriver && trip.status === 'open') || (!isDriver && requestStatus === 'matched' && trip.status !== 'enroute')) activeIdx = 1;
              if (trip.status === 'matched') activeIdx = 1;
              if (trip.status === 'enroute') activeIdx = 2;
              if (trip.status === 'completed') activeIdx = 3;

              const baseColor = theme === 'dark' ? '#374151' : '#e5e7eb';
              const progressPercent = `${(activeIdx / 3) * 100}%` as any;

              return (
                <View style={{ position: 'relative', paddingHorizontal: 6, paddingTop: 8 }}>
                  <View style={{ position: 'absolute', left: 6, right: 6, top: 18, height: 2, backgroundColor: baseColor }} />
                  <MotiView
                    from={{ width: 0 }}
                    animate={{ width: progressPercent }}
                    transition={{ type: 'timing', duration: 400 }}
                    style={{ position: 'absolute', left: 6, top: 18, height: 2, backgroundColor: colors.primary }}
                  />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    {labels.map((label, idx) => {
                      const active = idx <= activeIdx;
                      return (
                        <View key={label} style={{ alignItems: 'center', flexBasis: '25%', maxWidth: '25%' }}>
                          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: active ? colors.primary : 'transparent', borderWidth: 2, borderColor: active ? colors.primary : baseColor }} />
                          <Text style={{ fontSize: 10, marginTop: 6, color: active ? colors.text : colors.textSecondary, textAlign: 'center', maxWidth: 72 }} numberOfLines={1} ellipsizeMode="tail">{label}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })()}
            {/* Inline actions (replace swipe) */}
            {(() => {
              const isPast = ['completed', 'cancelled'].includes(trip.status);
              if (isPast) return null;
              const actions: React.ReactNode[] = [];
              const canStartOrEnd = isDriver && (trip.status === 'matched' || trip.status === 'enroute');
              const canMessage = (!isDriver && (trip.status === 'matched' || trip.status === 'enroute')) || (isDriver && (trip.status === 'matched' || trip.status === 'enroute'));
              const canCancel = (!isDriver && (requestStatus === 'requested' || trip.status === 'open')) || (isDriver && !['completed','cancelled'].includes(trip.status));

              const handleStartOrEnd = () => advanceStatus(trip.id as any);
              const handleMessage = () => router.push(`/chat/${trip.id}`);
              const handleCancel = () => {
                if (isDriver) updateRide(trip.id as any, { status: 'cancelled' });
                else cancelRequest(trip.id as any);
              };

              if (canStartOrEnd) {
                actions.push(
                  <Button
                    key="primary"
                    label={trip.status === 'matched' ? 'Start' : 'End'}
                    onPress={handleStartOrEnd}
                    size="sm"
                  />
                );
              }
              if (canMessage) {
                actions.push(
                  <Button
                    key="message"
                    label="Message"
                    onPress={handleMessage}
                    size="sm"
                    variant="outline"
                  />
                );
              }
              if (canCancel) {
                actions.push(
                  <Button
                    key="cancel"
                    label={isDriver ? 'Cancel ride' : 'Cancel'}
                    onPress={handleCancel}
                    size="sm"
                    variant="danger"
                  />
                );
              }

              if (actions.length === 0) return null;
              return (
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: 10 }}>
                  {/* divider */}
                </View>
              );
            })()}
            {(() => {
              const isPast = ['completed', 'cancelled'].includes(trip.status);
              if (isPast) return null;
              const canStartOrEnd = isDriver && (trip.status === 'matched' || trip.status === 'enroute');
              const canMessage = (!isDriver && (trip.status === 'matched' || trip.status === 'enroute')) || (isDriver && (trip.status === 'matched' || trip.status === 'enroute'));
              const canCancel = (!isDriver && (requestStatus === 'requested' || trip.status === 'open')) || (isDriver && !['completed','cancelled'].includes(trip.status));
              if (!(canStartOrEnd || canMessage || canCancel)) return null;

              const handleStartOrEnd = () => advanceStatus(trip.id as any);
              const handleMessage = () => router.push(`/chat/${trip.id}`);
              const handleCancel = () => {
                if (isDriver) updateRide(trip.id as any, { status: 'cancelled' });
                else cancelRequest(trip.id as any);
              };

              return (
                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
                  {canMessage && (
                    <Button label="Message" onPress={handleMessage} size="sm" variant="outline" />
                  )}
                  {canStartOrEnd && (
                    <Button label={trip.status === 'matched' ? 'Start' : 'End'} onPress={handleStartOrEnd} size="sm" />
                  )}
                  {canCancel && (
                    <Button label={isDriver ? 'Cancel ride' : 'Cancel'} onPress={handleCancel} size="sm" variant="danger" />
                  )}
                </View>
              );
            })()}
            {/* Earnings chip (driver, completed) */}
            {isDriver && trip.status === 'completed' && (
              <View style={{ marginTop: 8 }}>
                <Pressable style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: (colors.success + '20') as any, borderWidth: StyleSheet.hairlineWidth, borderColor: (colors.success + '40') as any }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="cash" size={14} color={colors.success} />
                    <Text style={{ marginLeft: 6, fontWeight: '800', color: colors.text }}>
                      Earnings: ${((trip.passengers?.length || 0) * trip.price).toFixed(0)} ({trip.passengers?.length || 0} seat{(trip.passengers?.length || 0) === 1 ? '' : 's'})
                    </Text>
                  </View>
                </Pressable>
              </View>
            )}
            </Card>
          </Pressable>
      </MotiView>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

      {/* Fixed header (outside list) to avoid layout jump on scroll)
         Keep AppHeader and Role toggle pinned, let tabs/count scroll with list below. */}
      <View>
        <AppHeader
          title={viewRole === 'driver' ? 'Manage Rides' : 'My Trips'}
          showRoleToggle={false}
          rightAccessory={(
            <Pressable
              onPress={() => router.navigate('/notifications')}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              style={{ padding: 8, marginRight: -8 }}
            >
              <View>
                <Ionicons name="notifications-outline" size={20} color={colors.text} />
                {notifications?.some?.((n: any) => !n.read) && (
                  <View style={{ position: 'absolute', top: -1, right: -1, width: 10, height: 10, borderRadius: 999, backgroundColor: colors.primary }} />
                )}
              </View>
            </Pressable>
          )}
        />

        {/* Local view-role toggle (fixed) – premium segmented control */}
        <View style={{ paddingHorizontal: 16, marginTop: -4, marginBottom: 8 }}>
          <View
            onLayout={(e) => setSegWidth(e.nativeEvent.layout.width)}
            style={{
              position: 'relative',
              flexDirection: 'row',
              alignItems: 'center',
              padding: 4,
              borderRadius: 999,
              backgroundColor: theme === 'dark' ? '#1f2937' : '#f3f4f6',
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.border,
              shadowColor: theme === 'dark' ? '#000' : '#111827',
              shadowOpacity: theme === 'dark' ? 0.18 : 0.06,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 },
            }}
          >
            {/* Animated thumb */}
            <MotiView
              from={{ translateX: 0, backgroundColor: colors.primary }}
              animate={{
                translateX: viewRole === 'driver' ? Math.max(0, (segWidth - 8) / 2) : 0,
                backgroundColor: viewRole === 'driver' ? colors.warning : colors.primary,
              }}
              transition={{ type: 'timing', duration: 220 }}
              style={{
                position: 'absolute',
                top: 4,
                bottom: 4,
                left: 4,
                width: Math.max(0, (segWidth - 8) / 2),
                borderRadius: 999,
                backgroundColor: viewRole === 'driver' ? colors.warning : colors.primary,
              }}
            />

            {/* Passenger segment with count badge */}
            <Pressable
              onPress={async () => { if (viewRole !== 'passenger') { await Haptics.selectionAsync(); setViewRole('passenger'); } }}
              style={({ pressed }) => ([
                {
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 999,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                { transform: [{ scale: pressed ? 0.98 : 1 }] },
              ])}
              accessibilityRole="button"
              accessibilityLabel="Passenger trips"
              accessibilityState={{ selected: viewRole === 'passenger' }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name={viewRole === 'passenger' ? 'person' : 'person-outline'} size={14} color={viewRole === 'passenger' ? '#ffffff' : colors.textSecondary} />
                <Text style={{ marginLeft: 6, fontWeight: viewRole === 'passenger' ? '800' : '600', color: viewRole === 'passenger' ? '#ffffff' : colors.textSecondary }}>
                  Passenger Trips
                </Text>
                <View style={{ marginLeft: 4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, backgroundColor: viewRole === 'passenger' ? '#ffffff30' : colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: viewRole === 'passenger' ? '#ffffff50' : colors.border }}>
                  <Text style={{ fontSize: 10, fontWeight: viewRole === 'passenger' ? '900' : '700', color: viewRole === 'passenger' ? '#fff' : colors.textSecondary }}>{counts.passenger.total}</Text>
                </View>
              </View>
            </Pressable>

            {/* Driver segment with count badge */}
            <Pressable
              onPress={async () => { if (viewRole !== 'driver') { await Haptics.selectionAsync(); setViewRole('driver'); } }}
              style={({ pressed }) => ([
                {
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 999,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                { transform: [{ scale: pressed ? 0.98 : 1 }] },
              ])}
              accessibilityRole="button"
              accessibilityLabel="Driver trips"
              accessibilityState={{ selected: viewRole === 'driver' }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name={viewRole === 'driver' ? 'car-sport' : 'car-sport-outline'} size={14} color={viewRole === 'driver' ? '#111827' : colors.textSecondary} />
                <Text style={{ marginLeft: 6, fontWeight: viewRole === 'driver' ? '800' : '600', color: viewRole === 'driver' ? '#111827' : colors.textSecondary }}>
                  Driver Trips
                </Text>
                <View style={{ marginLeft: 4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, backgroundColor: viewRole === 'driver' ? '#00000010' : colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: viewRole === 'driver' ? '#00000020' : colors.border }}>
                  <Text style={{ fontSize: 10, fontWeight: viewRole === 'driver' ? '900' : '700', color: viewRole === 'driver' ? '#111827' : colors.textSecondary }}>{counts.driver.total}</Text>
                </View>
              </View>
            </Pressable>
          </View>
        </View>
      </View>

      <FlatList
        data={showSkeleton ? Array.from({ length: 5 }).map((_, i) => ({ id: `s_${i}` })) as any : data}
        keyExtractor={(item: any) => String(item.id)}
        renderItem={({ item, index }: any) => {
          if (showSkeleton) {
            return (
              <Card style={{
                marginHorizontal: 16,
                marginBottom: 12,
                padding: 12,
                backgroundColor: colors.surface,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
                shadowColor: '#000',
                shadowOpacity: theme === 'dark' ? 0.15 : 0.06,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 },
                elevation: theme === 'dark' ? 2 : 1,
              }}>
                <View style={{ height: 84, borderRadius: 12, backgroundColor: colors.border }} />
                <View style={{ height: 10 }} />
                <View style={{ height: 12, borderRadius: 6, backgroundColor: colors.border, width: '60%' }} />
                <View style={{ height: 8 }} />
                <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.border, width: '40%' }} />
              </Card>
            );
          }
          return renderTripCard(item as Ride, index);
        }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: bottomContentPadding(insets) + 24, paddingTop: 8 }}
        scrollIndicatorInsets={bottomScrollIndicators(insets)}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={10}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews
        ListHeaderComponent={(
          <View>
            {/* Count header */}
            <SectionHeader title={`${viewRole === 'driver' ? 'Your rides' : 'Your trips'} • ${currentTabCount} / ${roleTotal}`} />

            {/* Sub-tabs: line underline style for Requests / Active / Past */}
            <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
                {(['requests','active','past'] as const).map((key) => {
                  const label = key === 'requests' ? 'Requests' : key === 'active' ? 'Active' : 'Past';
                  const active = selectedTab === key;
                  const badge = tabCounts[key];
                  return (
                    <Pressable
                      key={key}
                      onPress={async () => { await Haptics.selectionAsync(); setSelectedTab(key); }}
                      style={{ paddingBottom: 10, alignItems: 'center' }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ fontWeight: '800', color: active ? colors.primary : colors.textSecondary }}>{label}</Text>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: active ? colors.primary : colors.textSecondary }}>{badge}</Text>
                      </View>
                      {active && <View style={{ height: 2, backgroundColor: colors.primary, width: 28, marginTop: 8, borderRadius: 2 }} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <View style={{ height: 10 }} />
            {/* Past sub-tabs and quick summary */}
            {selectedTab === 'past' && (
              <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
                <View style={{
                  position: 'relative',
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 4,
                  borderRadius: 999,
                  backgroundColor: theme === 'dark' ? '#111827' : '#fff',
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: colors.border,
                  gap: 8,
                }}>
                  {(['history','summary'] as const).map((key) => {
                    const active = pastSubTab === key;
                    const label = key === 'history' ? 'History' : (viewRole === 'driver' ? 'Earnings' : 'Payments');
                    return (
                      <Pressable
                        key={key}
                        onPress={async () => { await Haptics.selectionAsync(); setPastSubTab(key); }}
                        style={({ pressed }) => ([
                          {
                            flex: 1,
                            paddingVertical: 8,
                            borderRadius: 999,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: active ? (colors.primary + '12') : 'transparent',
                            borderWidth: active ? StyleSheet.hairlineWidth : 0,
                            borderColor: active ? colors.primary : 'transparent',
                          },
                          { transform: [{ scale: pressed ? 0.98 : 1 }] },
                        ])}
                      >
                        <Text style={{ color: active ? colors.primary : colors.textSecondary, fontWeight: '800' }}>{label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {pastSubTab === 'summary' && pastSummary && (
                  <Card style={{ marginTop: 12, marginBottom: 12, padding: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ color: colors.textSecondary }}>{pastSummary.label}</Text>
                      <Text style={{ color: colors.text, fontWeight: '900' }}>{pastSummary.value}</Text>
                    </View>
                    <Text style={{ marginTop: 6, color: colors.textSecondary, fontSize: 12 }}>{pastSummary.sub}</Text>
                  </Card>
                )}
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={(
          (() => {
            const isDriver = viewRole === 'driver';
            if (selectedTab === 'active') {
              return (
                <EmptyState
                  title={isDriver ? 'No active rides' : 'No active trips'}
                  subtitle={isDriver ? 'Post a ride and start accepting passengers.' : 'Join a ride to save it to your trips.'}
                  icon={isDriver ? 'car-sport-outline' : 'compass-outline'}
                  onCreate={() => router.navigate(isDriver ? '/(tabs)/create' : '/(tabs)/results')}
                  createLabel={isDriver ? 'Create Ride' : 'Browse Rides'}
                />
              );
            }
            if (selectedTab === 'requests') {
              return (
                <EmptyState
                  title="No pending requests"
                  subtitle={isDriver ? 'Passenger requests awaiting approval will show here.' : 'Requests waiting for driver response will show here.'}
                  icon={isDriver ? 'people-outline' : 'hourglass-outline'}
                />
              );
            }
            return (
              <EmptyState
                title={isDriver ? 'No past rides' : 'No past trips'}
                subtitle={isDriver ? 'Finished rides and cancellations will appear here.' : 'Completed or cancelled rides will show up here.'}
                icon={isDriver ? 'flag-outline' : 'checkmark-done-outline'}
              />
            );
          })()
        )}
      />
      {/* Bottom fade overlay removed per user request */}

      {/* Long-press actions sheet */}
      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={sheetTrip ? `${sheetTrip.origin} → ${sheetTrip.destination}` : undefined}
        maxHeightPercent={65}
      >
        {sheetTrip && (
          <View style={{ gap: 8 }}>
            <Pressable
              onPress={() => {
                setSheetOpen(false);
                onPressTrip(sheetTrip);
              }}
              style={{ paddingVertical: 12, flexDirection: 'row', alignItems: 'center' }}
              accessibilityRole="button"
            >
              <Ionicons name="eye" size={18} color={colors.text} />
              <Text style={{ marginLeft: 8, fontWeight: '700', color: colors.text }}>Open details</Text>
            </Pressable>

            <Pressable
              onPress={async () => {
                setSheetOpen(false);
                await openDirections(sheetTrip.origin, sheetTrip.destination);
              }}
              style={{ paddingVertical: 12, flexDirection: 'row', alignItems: 'center' }}
              accessibilityRole="button"
            >
              <Ionicons name="navigate" size={18} color={colors.text} />
              <Text style={{ marginLeft: 8, fontWeight: '700', color: colors.text }}>Open in Maps</Text>
            </Pressable>

            {/* Passenger quick action */}
            {viewRole === 'passenger' && (
              <Pressable
                onPress={() => {
                  setSheetOpen(false);
                  copyRideICS({ id: sheetTrip.id as any, origin: sheetTrip.origin, destination: sheetTrip.destination, dateISO: sheetTrip.dateISO, durationMin: sheetTrip.durationMin, price: sheetTrip.price });
                }}
                style={{ paddingVertical: 12, flexDirection: 'row', alignItems: 'center' }}
                accessibilityRole="button"
              >
                <Ionicons name="calendar" size={18} color={colors.text} />
                <Text style={{ marginLeft: 8, fontWeight: '700', color: colors.text }}>Add to calendar</Text>
              </Pressable>
            )}
          </View>
        )}
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  roleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
});