// app/(tabs)/index.tsx
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { View, Text,RefreshControl, Pressable, StyleSheet, BackHandler, Platform, ActivityIndicator, FlatList } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { bottomContentPadding, bottomScrollIndicators, mapSpacerHeight } from '../../lib/ui';
import { ScreenLayout } from '../../components/ui';
import { AppHeader } from '../../components/ui/AppHeader';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../../hooks/useTheme';
import { RideCard } from '../../components/RideCard';
import { RideCardCompact } from '../../components/RideCardCompact';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { RidePeek } from '../../components/RidePeek';
import { toastThenGo } from '../../utils/flows';
// SearchBar removed per new design
import { Card } from '../../components/ui/Card';
import { SkeletonCard } from '../../components/ui/SkeletonCard';
import { SkeletonLine } from '../../components/ui/SkeletonLine';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import { CreateFab } from '../../components/ui/CreateFab';
// StickyFooter not used on Home
import { Button } from '../../components/ui/Button';
// Validation-driven search removed
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { useToastStore } from '../../lib/smartToast';
import { useStore } from '../../store';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
// MiniMap preview removed from Home
import { DEMO_PLACES } from '../../data/places';
import { driverDailyStats } from '../../lib/stats';
import { useRideFilters } from '../../hooks/useRideSelectors';
import { FilterTimeSpan } from '../../types/models';

// Chip-based primary filters removed; use BottomSheet funnel instead

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { rides, toggleSaveRide, reseedData, filters, setFilters, recentSearches, addRecentSearch, requestSeat, cancelRequest, profile, role, setRole, myRequests, lastRoleByScreen, setLastRoleForScreen, lastViewModeByRole, setLastViewMode, seedBetaData, autoSeedToastShown, setAutoSeedToastShown, isOnline, setLastTripsTab } = useStore();
  const [filtersOpen, setFiltersOpen] = useState(false);
  type QuickFilter = 'week' | 'nearby';
  // Default to a non-date-constrained filter to avoid empty results in demos
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('nearby');
  const [minSeats, setMinSeats] = useState<number>(2);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(25);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [minDriverRating, setMinDriverRating] = useState<number | undefined>(undefined);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [peek, setPeek] = useState<null | (typeof rides)[number]>(null);
  // Default to list view on first load to avoid showing the full-screen map as background
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const firstMountRef = useRef(true);
  const [headerHeight, setHeaderHeight] = useState(0);
  const insets = useSafeAreaInsets();
  // header/tab bar size handled via shared helpers
  const [resolvingLocation, setResolvingLocation] = useState(true);
  const [city, setCity] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [usingDefaultLocation, setUsingDefaultLocation] = useState<boolean>(false);
  const { showToast } = useToastStore();
  const { filtered: filteredRides, myRidesOpen, anyFilterActive, activeFilterCount } = useRideFilters({
    minSeats,
    verifiedOnly,
    maxDistanceKm,
    maxPrice,
    minDriverRating,
  });

  // Stable renderers for horizontal carousels to reduce re-renders
  const renderCarouselItem = useCallback(({ item }: { item: any }) => (
    <View style={{ width: 280 }}>
      <RideCard ride={item} noMargin />
    </View>
  ), []);
  const keyRide = useCallback((item: any) => (item && (item as any).__type === 'chips' ? 'chips' : item.id), []);
  const getCarouselItemLayout = useCallback((_: any, index: number) => {
    const ITEM_WIDTH = 280 + 12; // card width + gap
    const START_PADDING = 16; // contentContainerStyle left padding
    return { length: ITEM_WIDTH, offset: START_PADDING + index * ITEM_WIDTH, index };
  }, []);

  // Small visual spinner when the role changes to signal dataset refresh
  const [roleSwitching, setRoleSwitching] = useState(false);
  const prevRoleRef = useRef(role);
  useEffect(() => {
    if (prevRoleRef.current !== role) {
      setRoleSwitching(true);
      const t = setTimeout(() => setRoleSwitching(false), 450);
      prevRoleRef.current = role;
      return () => clearTimeout(t);
    }
  }, [role]);

  // Driver datasets
  const driverActive = myRidesOpen; // active/open/matched/enroute
  // Unified list data for the main feed (role-aware). For drivers, Home shows a concise snapshot only.
  const listData = useMemo(() => (role === 'driver' ? driverActive : filteredRides), [role, driverActive, filteredRides]);

  // Lightweight infinite rendering: render in chunks and extend on scroll
  const PAGE_SIZE = 24;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  useEffect(() => {
    // Reset visible count when dataset or role/tab changes
    setVisibleCount(PAGE_SIZE);
  }, [role, listData.length]);

  const totalPendingForDriver = useMemo(() => {
    return myRidesOpen.reduce((sum, r) => sum + (r.pendingRequests?.length || 0), 0);
  }, [myRidesOpen]);

  // Simple derived driver stats (demo heuristics)
  const driverStats = useMemo(() => {
    if (role !== 'driver') return null;
    const stats = driverDailyStats(rides, profile.id);
    return {
      earnings: stats.earningsToday,
      seatsFilled: stats.seatsFilledToday,
      pending: stats.pendingRequests,
    };
  }, [role, rides, profile.id]);

  // Compose FlatList data; passenger chips removed, show all rides
  const flatData = useMemo(() => {
    if (role === 'driver') return driverActive.slice(0, 2);
    return listData.slice(0, visibleCount);
  }, [role, driverActive, listData, visibleCount]);

  // Auto-seed if absolutely no rides (user bypassed landing or storage cleared)
  const [autoSeeding, setAutoSeeding] = useState(false);
  useEffect(() => {
    if (!rides.length && !autoSeeding) {
      setAutoSeeding(true);
      seedBetaData()
        .then(() => {
          if (!autoSeedToastShown) {
            showToast({ type: 'success', title: 'Demo data loaded', message: 'Explore available rides.' });
            setAutoSeedToastShown();
          }
        })
        .finally(() => setTimeout(() => setAutoSeeding(false), 400));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rides.length]);

  // Simulate initial loading
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Initialize role based on last used on Home screen
  useEffect(() => {
    const last = lastRoleByScreen?.home;
    if (last && last !== role) {
      setRole(last);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When role changes, optionally sync view mode from persisted store
  useEffect(() => {
    // Drivers should always remain in list mode to avoid background map confusion
    if (role === 'driver') {
      if (viewMode !== 'list') setViewMode('list');
      // Persist list mode for drivers only if not already set, to avoid update loops
      if (lastViewModeByRole?.driver !== 'list') {
        setLastViewMode('driver', 'list');
      }
      return;
    }

    // On first mount, keep list by default to avoid a jarring map background
    if (firstMountRef.current) {
      firstMountRef.current = false;
      // Only switch if the saved mode is explicitly 'list'; otherwise stay on list
      if (lastViewModeByRole && lastViewModeByRole[role] === 'list') {
        setViewMode('list');
      }
      return;
    }
    // After first mount, respect persisted choice for passengers
    if (lastViewModeByRole && lastViewModeByRole[role] && lastViewModeByRole[role] !== viewMode) {
      setViewMode(lastViewModeByRole[role]);
    }
  }, [role, lastViewModeByRole, viewMode]);

  // Persist last used role for Home when it changes
  useEffect(() => {
    if (role) {
      setLastRoleForScreen('home', role);
    }
  }, [role, setLastRoleForScreen]);

  // Resolve user city (permission, reverse geocode)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setResolvingLocation(true);
        setLocationError(null);
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          // Graceful fallback to Halifax (demo)
          if (!cancelled) {
            setCity('Halifax');
            setUsingDefaultLocation(true);
            setLocationError(null);
          }
        } else {
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          const geo = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
          const place = geo?.[0];
          if (!cancelled) {
            setCity(place?.city || place?.subregion || place?.region || null);
            setUsingDefaultLocation(false);
          }
        }
      } catch (e) {
        if (!cancelled) {
          // Graceful fallback
          setCity('Halifax');
          setUsingDefaultLocation(true);
          setLocationError(null);
        }
      } finally {
        if (!cancelled) setResolvingLocation(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const retryLocation = async () => {
    try {
      setResolvingLocation(true);
      setLocationError(null);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setCity('Halifax');
        setUsingDefaultLocation(true);
        setLocationError(null);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const geo = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      const place = geo?.[0];
      setCity(place?.city || place?.subregion || place?.region || null);
      setUsingDefaultLocation(false);
    } catch (e) {
  setCity('Halifax');
  setUsingDefaultLocation(true);
  setLocationError(null);
    } finally {
      setResolvingLocation(false);
    }
  };

  // Apply quick filter tiles to filters (avoid strict date constraints in demos)
  useEffect(() => {
    if (quickFilter === 'week') {
      setFilters({ time: FilterTimeSpan.Any });
      setMaxDistanceKm(50);
    } else if (quickFilter === 'nearby') {
      setFilters({ time: FilterTimeSpan.Any });
      setMaxDistanceKm(15);
    }
  }, [quickFilter, setFilters]);

  // Android hardware back closes Peek first
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (peek) {
        setPeek(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [peek]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    reseedData();
    setRefreshing(false);
  };

  // Search submit removed

  // filteredRides, anyFilterActive, activeFilterCount now provided by hook

  // (Legacy clearFilters removed; rely on explicit Reset handler in sheet)

  const handleCreateRide = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  router.navigate('/(tabs)/create');
  };

  // Hero carousels data
  const leavingSoon = useMemo(() => {
    const now = new Date();
    const sixHoursFromNow = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    return filteredRides
      .filter(r => {
        const t = new Date(r.dateISO);
        return t >= now && t <= sixHoursFromNow;
      })
      .slice(0, 10);
  }, [filteredRides]);

  const nearYou = useMemo(() => {
    return filteredRides
      .filter(r => (typeof r.distanceKm === 'number' ? r.distanceKm <= 15 : false))
      .slice(0, 12);
  }, [filteredRides]);

  // Remove Under $20 grouping per new design

  // Top Drivers nearby (highest rated within 15km)
  const topDrivers = useMemo(() => {
    const nearby = filteredRides.filter(r => (typeof r.distanceKm === 'number' ? r.distanceKm <= 15 : false));
    const map = new Map<string, { id: string; name: string; rating: number; count: number; nearestKm?: number }>();
    for (const r of nearby) {
      const d = r.driver;
      const prev = map.get(d.id);
      const dist = typeof r.distanceKm === 'number' ? Math.round(r.distanceKm) : undefined;
      if (!prev) {
        map.set(d.id, { id: d.id, name: d.name, rating: d.rating || 0, count: 1, nearestKm: dist });
      } else {
        prev.count += 1;
        if (typeof dist === 'number' && (typeof prev.nearestKm !== 'number' || dist < prev.nearestKm)) prev.nearestKm = dist;
      }
    }
    return Array.from(map.values())
      .sort((a, b) => (b.rating - a.rating) || ((a.nearestKm || 9999) - (b.nearestKm || 9999)))
      .slice(0, 3);
  }, [filteredRides]);

  // Sectioned by date ranges
  const todayRides = useMemo(() => {
    const today = new Date();
    return filteredRides.filter(r => new Date(r.dateISO).toDateString() === today.toDateString());
  }, [filteredRides]);

  const tomorrowRides = useMemo(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return filteredRides.filter(r => new Date(r.dateISO).toDateString() === tomorrow.toDateString());
  }, [filteredRides]);

  const thisWeekRides = useMemo(() => {
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() + 7);
    return filteredRides.filter(r => {
      const d = new Date(r.dateISO);
      const isToday = d.toDateString() === today.toDateString();
      const isTomorrow = d.toDateString() === new Date(today.getTime() + 24 * 60 * 60 * 1000).toDateString();
      return d > new Date(today.toDateString()) && d <= end && !isToday && !isTomorrow;
    });
  }, [filteredRides]);

  const firstName = (profile.name || '').split(' ')[0] || 'there';

  // Derive a single, consistent header label + count based on the active quick filter
  const weekRidesCount = useMemo(() => todayRides.length + tomorrowRides.length + thisWeekRides.length, [todayRides.length, tomorrowRides.length, thisWeekRides.length]);
  const passengerHeaderText = useMemo(() => {
    const cityLabel = city || 'Halifax';
    return `All rides in ${cityLabel} • ${listData.length}`;
  }, [city, listData.length]);

  return (
    <SafeAreaView edges={['top','left','right']} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Top content moved into ListHeaderComponent to avoid scroll-under overlap */}

      {/* Minimal summary removed to reduce redundancy; driver tabs moved to Trips */}

  {/* Curated sections to avoid an empty feel */}

      {viewMode === 'list' ? (
        <MotiView key={`${role}-${role === 'driver' ? 'driver' : 'passenger'}`} from={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'timing', duration: 180 }}>
          <FlatList
            data={flatData}
            keyExtractor={keyRide}
            renderItem={({ item }) => {
              const ride = item as any;
              return (
                <View key={ride.id} style={{ paddingHorizontal: 0, marginBottom: 0 }}>
                  <RideCardCompact ride={ride} onPress={() => router.push(`/(tabs)/ride/${ride.id}?from=home`)} />
                  {role === 'passenger' && ride.status === 'open' && (
                    <View style={{ marginHorizontal: 16, marginTop: 6, marginBottom: 12, flexDirection: 'row', gap: 8 }}>
                      <Pressable onPress={() => router.push(`/(tabs)/ride/${ride.id}?from=home`)} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', backgroundColor: colors.primary }}>
                        <Text style={{ color: '#fff', fontWeight: '800' }}>Request — ${ride.price}</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            }}
            ListHeaderComponent={(
              <View style={[styles.content, { paddingTop: 8, opacity: roleSwitching ? 0.6 : 1 }]}>        
                {/* App header with greeting + compact role toggle and notifications */}
                <AppHeader title={`Hey, ${firstName}!`} showRoleToggle={true} />

                {/* Location line */}
                <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>
                    {resolvingLocation ? 'Locating…' : (city ? `${city}` : 'Halifax')}
                  </Text>
                </View>

                {/* Auto-seed banner */}
                {autoSeeding && (
                  <View style={{ backgroundColor: colors.primary + '18', paddingHorizontal: 16, paddingVertical: 10 }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: colors.primary }}>Auto-loading demo rides…</Text>
                  </View>
                )}

                {/* Offline banner */}
                {!isOnline && (
                  <View style={{ backgroundColor: isDark ? '#3f3f46' : '#fff7ed', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.warning }}>Offline mode: showing saved rides</Text>
                  </View>
                )}

                {/* Role-aware banner + quick tiles */}
                {role === 'passenger' ? (
                  <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
                    {/* Role-aware banner */}
                    <View style={{ paddingVertical: 8, paddingHorizontal: 10, alignSelf: 'flex-start', borderRadius: 999, backgroundColor: colors.primary + '12', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="compass" size={14} color={colors.primary} />
                      <Text style={{ marginLeft: 6, fontWeight: '800', color: colors.primary, fontSize: 12 }}>Find rides near you</Text>
                    </View>
                    <Text style={{ marginTop: 8, color: colors.textSecondary, fontSize: 12 }}>Browse curated rides for this week or nearby.</Text>
                    {/* Quick category tiles */}
                    <View style={{ marginTop: 12, flexDirection: 'row', gap: 8 }}>
                      {[{ key: 'week', label: 'This Week', icon: 'calendar' }, { key: 'nearby', label: 'Nearby', icon: 'locate' }].map((t) => {
                        const active = quickFilter === (t.key as any);
                        return (
                          <Pressable key={t.key} onPress={async () => { setQuickFilter(t.key as any); try { await Haptics.selectionAsync(); } catch {} }}
                            style={({ pressed }) => ([
                              { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primary + '12' : colors.surface },
                              { transform: [{ scale: pressed ? 0.98 : 1 }] },
                            ])}
                          >
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <Ionicons name={t.icon as any} size={14} color={active ? colors.primary : colors.textSecondary} />
                              <Text style={{ fontWeight: '800', color: active ? colors.primary : colors.textSecondary }}>{t.label}</Text>
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : (
                  <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
                    {/* Driver dashboard header with CTA */}
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable onPress={handleCreateRide} style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: '#FBBF24' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                          <Ionicons name="add" size={16} color="#111827" />
                          <Text style={{ color: '#111827', fontWeight: '800' }}>Create Ride</Text>
                        </View>
                      </Pressable>
                      {totalPendingForDriver > 0 && (
                        <Pressable onPress={() => { const first = myRidesOpen.find(r => (r.pendingRequests?.length || 0) > 0); if (first) router.push(`/(tabs)/passengers/${first.id}`); }} style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: colors.warning + '18', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.warning + '55' }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                            <Ionicons name="people" size={16} color={colors.warning} />
                            <Text style={{ color: colors.warning, fontWeight: '800' }}>{totalPendingForDriver} Pending</Text>
                          </View>
                        </Pressable>
                      )}
                    </View>
                    {/* Driver earnings summary (single line) */}
                    {driverStats && (
                      <View style={{ marginTop: 12, padding: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: isDark ? colors.surface : colors.primary + '12' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Ionicons name="cash" size={16} color={colors.text} />
                            <Text style={{ color: colors.textSecondary, fontWeight: '800' }}>Earnings this week</Text>
                          </View>
                          <Text style={{ color: colors.text, fontWeight: '900' }}>${driverStats.earnings.toFixed(0)}</Text>
                        </View>
                      </View>
                    )}
                  </View>
                )}
                {/* Notifications banner removed for cleaner header */}

                {/* Contextual header */}
                {role === 'driver' ? (
                  <View style={{ paddingHorizontal: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <SectionHeader title={`Active Rides (${driverActive.length})`} />
                    </View>
                    <Pressable onPress={() => router.navigate('/(tabs)/results')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ color: colors.text, fontWeight: '800', marginRight: 6 }}>View all rides</Text>
                      <Ionicons name="chevron-forward" size={16} color={colors.text} />
                    </Pressable>
                  </View>
                ) : (
                  <View style={{ paddingHorizontal: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>{passengerHeaderText}</Text>
                    <Pressable onPress={() => router.navigate('/(tabs)/results')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ color: '#3B82F6', fontWeight: '800', marginRight: 6 }}>View all rides</Text>
                      <Ionicons name="chevron-forward" size={16} color="#3B82F6" />
                    </Pressable>
                  </View>
                )}
                {/* Passenger filter chips now sticky via first list item */}

                {/* Passenger feed carousels (kept concise) */}
                {role === 'passenger' && (
                  <View style={{ gap: 12, marginBottom: 12 }}>
                    {/* Upcoming Trips */}
                    {(() => {
                      const upcoming = rides.filter(r =>
                        (r.status === 'matched' || r.status === 'enroute' || r.status === 'open') &&
                        (r.passengers || []).some(p => p.id === profile.id)
                      ).slice(0, 3);
                      if (upcoming.length === 0) return null;
                      return (
                        <View style={{ paddingHorizontal: 16 }}>
                          <Text style={{ fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 6 }}>Your upcoming trips</Text>
                          {upcoming.map(u => (
                            <Pressable key={`up_${u.id}`} onPress={() => router.push(`/(tabs)/ride/${u.id}`)} style={{ padding: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface, marginBottom: 8 }}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <View style={{ flex: 1, paddingRight: 8 }}>
                                  <Text style={{ fontWeight: '800', color: colors.text }}>{u.origin} → {u.destination}</Text>
                                  <Text style={{ color: colors.textSecondary, marginTop: 2 }}>{new Date(u.dateISO).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                              </View>
                            </Pressable>
                          ))}
                        </View>
                      );
                    })()}
                    {nearYou.length > 0 && (
                      <View>
                        <Text style={{ paddingHorizontal: 16, fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 6 }}>Recommended near you</Text>
                        <FlatList
                          data={nearYou.slice(0, 8)}
                          keyExtractor={keyRide}
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
                          renderItem={renderCarouselItem}
                          getItemLayout={getCarouselItemLayout}
                          initialNumToRender={4}
                          maxToRenderPerBatch={6}
                          windowSize={5}
                          removeClippedSubviews
                        />
                      </View>
                    )}
                    {tomorrowRides.length > 0 && (
                      <View>
                        <Text style={{ paddingHorizontal: 16, fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 6 }}>Based on your last trip</Text>
                        <FlatList
                          data={tomorrowRides.slice(0, 8)}
                          keyExtractor={keyRide}
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
                          renderItem={renderCarouselItem}
                          getItemLayout={getCarouselItemLayout}
                          initialNumToRender={4}
                          maxToRenderPerBatch={6}
                          windowSize={5}
                          removeClippedSubviews
                        />
                      </View>
                    )}
                    {todayRides.length > 0 && (
                      <View>
                        <Text style={{ paddingHorizontal: 16, fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 6 }}>Popular routes today</Text>
                        <FlatList
                          data={todayRides.slice(0, 8)}
                          keyExtractor={keyRide}
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
                          renderItem={renderCarouselItem}
                          getItemLayout={getCarouselItemLayout}
                          initialNumToRender={4}
                          maxToRenderPerBatch={6}
                          windowSize={5}
                          removeClippedSubviews
                        />
                      </View>
                    )}
                  </View>
                )}

                {/* Driver contextual card removed to avoid duplication with Active Rides list */}
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginHorizontal: 16, marginBottom: 8 }} />
              </View>
            )}
            ListEmptyComponent={(
              <View style={{ marginTop: 12, marginBottom: 16, paddingHorizontal: 16 }}>
                <EmptyState
                  title={role === 'driver' ? 'No active rides' : 'No rides yet'}
                  subtitle={role === 'driver' ? 'Create a ride to get started and start accepting passengers.' : 'It’s quiet right now — try widening filters or browse all rides.'}
                  icon={role === 'driver' ? 'car-sport' : 'search'}
                  onCreate={role === 'driver' ? handleCreateRide : undefined}
                  onClear={role === 'passenger' ? () => router.navigate('/(tabs)/results') : undefined}
                  clearLabel={role === 'passenger' ? 'Browse all rides' : undefined}
                  createLabel={role === 'driver' ? 'Create ride' : undefined}
                  hint={role === 'passenger' ? undefined : undefined}
                />
              </View>
            )}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            contentContainerStyle={{ paddingBottom: bottomContentPadding(insets, 120), paddingTop: 8 }}
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              if (role !== 'driver' && visibleCount < listData.length) setVisibleCount(c => Math.min(c + PAGE_SIZE, listData.length));
            }}
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={10}
            removeClippedSubviews
          />
        </MotiView>
      ) : (
        <MotiView style={{ flex: 1 }} from={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'timing', duration: 180 }}>
          <MapView
            style={{ flex: 1 }}
            provider={PROVIDER_DEFAULT}
            initialRegion={{
              latitude: (() => {
                const data = role === 'driver' ? myRidesOpen : filteredRides;
                const withCoords = data.find(r => typeof (r as any).originLat === 'number' && typeof (r as any).originLng === 'number');
                return withCoords ? (withCoords as any).originLat : 44.6488;
              })(),
              longitude: (() => {
                const data = role === 'driver' ? myRidesOpen : filteredRides;
                const withCoords = data.find(r => typeof (r as any).originLat === 'number' && typeof (r as any).originLng === 'number');
                return withCoords ? (withCoords as any).originLng : -63.5752;
              })(),
              latitudeDelta: 0.5,
              longitudeDelta: 0.5,
            }}
          >
            {(() => {
              const data = role === 'driver' ? myRidesOpen : filteredRides;
              return data.slice(0, 60).map((r) => {
                const fromLat = typeof (r as any).originLat === 'number' ? (r as any).originLat : DEMO_PLACES.find(p => p.name.toLowerCase() === r.origin.toLowerCase())?.lat;
                const fromLng = typeof (r as any).originLng === 'number' ? (r as any).originLng : DEMO_PLACES.find(p => p.name.toLowerCase() === r.origin.toLowerCase())?.lng;
                if (typeof fromLat !== 'number' || typeof fromLng !== 'number') return null;
                return (
                  <Marker
                    key={r.id}
                    coordinate={{ latitude: fromLat, longitude: fromLng }}
                    title={`${r.origin} → ${r.destination}`}
                    description={`$${r.price} • ${r.seatsLeft} seats`}
                    onPress={() => setPeek(r)}
                  />
                );
              });
            })()}
          </MapView>
          {/* Top-right 'Switch to List' control */}
          {/* Bottom-right 'Switch to List' control */}
          <View style={{ position: 'absolute', right: 12, bottom: mapSpacerHeight(insets, 8) + 72 }}>
            <Button
              label={"Switch to List"}
              variant="ghost"
              textColor={colors.text}
              size="sm"
              onPress={async () => {
                await Haptics.selectionAsync();
                setViewMode('list');
                setLastViewMode(role, 'list');
              }}
            />
          </View>
          {/* Bottom overlay with top 2 rides */}
          <View style={{ position: 'absolute', left: 12, right: 12, bottom: mapSpacerHeight(insets, 8) }}>
            <View style={{ borderRadius: 16, padding: 10, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary, marginBottom: 6 }}>
                Nearby rides
              </Text>
              {(role === 'driver' ? myRidesOpen : filteredRides).slice(0, 2).map(r => (
                <View key={`mapmini_${r.id}`} style={{ marginBottom: 8 }}>
                  <RideCardCompact ride={r} onPress={() => router.push(`/(tabs)/ride/${r.id}`)} />
                </View>
              ))}
              {/* Removed bottom CTAs to enforce single-CTA policy */}
            </View>
          </View>
          <View pointerEvents="none" style={{ height: mapSpacerHeight(insets) }} />
        </MotiView>
  )}

      {/* Filters removed for a more minimal home — direct browsing only */}

      {/* Quick Peek Bottom Sheet */}
      <BottomSheet visible={!!peek} onClose={() => setPeek(null)}>
        {peek && (
          <View style={{ gap: 16 }}>
            <RidePeek ride={peek} />
            <Pressable
              onPress={() => {
                try { if (peek?.id) requestSeat(peek.id as any); } catch {}
                toastThenGo({
                  text1: 'Request sent',
                  text2: 'We\'ll notify the driver',
                  to: '/(tabs)/trips',
                  delay: 800,
                  type: 'success',
                });
                setPeek(null);
              }}
              style={{
                backgroundColor: colors.primary,
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '800' }}>
                Quick Book — ${peek?.price}
              </Text>
            </Pressable>
            <Button
              label="View details"
              variant="outline"
              onPress={() => {
                const id = peek?.id;
                setPeek(null);
                if (id) router.push(`/(tabs)/ride/${id}?from=home`);
              }}
            />
          </View>
        )}
      </BottomSheet>
      {/* Limit floating CTAs: show CreateFab only when list is empty and in driver mode; show View All only when no filters are active */}
      {/* CreateFab reserved for Home driver empty state remains */}
  {viewMode === 'list' && (
    <CreateFab onPress={() => {
      if (role === 'driver') handleCreateRide();
      else {
        const path = quickFilter === 'nearby'
          ? '/(tabs)/results?preset=nearby'
          : '/(tabs)/results?range=week&maxDistanceKm=50';
        router.navigate(path);
      }
    }} />
  )}
      {false && (
        <View />
      )}
      {/* Label hint near FAB based on role */}
      {/* Removed external FAB label; now integrated in extended FAB */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Removed legacy header styles after simplifying to banner
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 8,
    // bottom padding is injected via contentContainerStyle at runtime
  },
  quickActions: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 24,
    zIndex: 0,
  },
  actionCard: {
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  actionIconContainer: {
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pillActionCard: {
    flex: 1,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  pillAction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  pillIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActionText: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  smallActionCard: {
    flex: 1,
  },
  smallAction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 8,
  },
  smallActionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  searchSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  upcomingSection: {
    marginBottom: 24,
  },
  horizontalScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  horizontalCard: {
    width: 280,
  },
  allRidesSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  filterResults: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsText: {
    fontSize: 14,
  },
  clearButton: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    marginHorizontal: 16,
  },
  emptyCard: {
    padding: 40,
    alignItems: 'center',
  },
  emptyIcon: {
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  createButton: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});