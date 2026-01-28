// app/(tabs)/results.tsx
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { RideCardCompact } from '../../components/RideCardCompact';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { DEMO_PLACES } from '../../data/places';
import * as Haptics from 'expo-haptics';
// SearchBar removed; rely on filters + chips
import { AppHeader } from '../../components/ui/AppHeader';
import { SectionHeader } from '../../components/SectionHeader';
import { Ionicons } from '@expo/vector-icons';

export default function ResultsScreen() {
  const params = useLocalSearchParams<{ 
    range?: string; 
    preset?: string; 
    maxPrice?: string; 
    minSeats?: string; 
    verified?: string; 
    q?: string; 
    maxDistanceKm?: string;
  }>();
  const range = (params.range as string) || undefined;
  const { colors } = useTheme();
  const { rides, toggleSaveRide, role, setRole, lastRoleByScreen, myRequests, profile } = useStore();
  const insets = useSafeAreaInsets();
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState<'soonest' | 'price'>('soonest');
  const [quickFilters, setQuickFilters] = useState<Set<string>>(new Set());
  // Search input removed from Results header - rely on chips and params

  // Initialize quick filter chips from URL params on first mount
  const initializedChips = useRef(false);
  useEffect(() => {
    if (initializedChips.current) return;
    const init = new Set<string>();
    const maxPriceParam = params.maxPrice ? Number(params.maxPrice) : undefined;
    const minSeatsParam = params.minSeats ? Number(params.minSeats) : undefined;
    const verifiedParam = (params.verified as string) === 'true';
    if (!Number.isNaN(minSeatsParam) && (minSeatsParam as number) >= 2) init.add('seats2+');
    if (!Number.isNaN(maxPriceParam) && (maxPriceParam as number) <= 25) init.add('under25');
    if (verifiedParam) init.add('verified');
    if (range === 'week') init.add('week');
    if (init.size > 0) setQuickFilters(init);
    initializedChips.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { title, list } = useMemo(() => {
    const now = new Date();
    let derivedTitle = 'Results';
    // Base dataset respects role
    let filtered = rides.filter(r => r.status === 'open');
    if (role === 'driver') {
      // Drivers: show only my rides (open/matched) or rides I'm managing
      filtered = rides.filter(r => r.driver.id === profile.id && (r.status === 'open' || r.status === 'matched'));
    } else {
      // Passengers: exclude rides I've already requested or joined
      filtered = rides.filter(r => {
        const amPassenger = (r.passengers || []).some(p => p.id === profile.id);
        const req = (myRequests as any)[r.id];
        const haveRequest = req === 'requested' || req === 'matched';
        return !amPassenger && !haveRequest && r.status !== 'cancelled' && r.status !== 'completed';
      });
    }

    // Text query
    const q = (params.q as string)?.trim()?.toLowerCase();
    if (q) {
      filtered = filtered.filter(ride => 
        ride.origin.toLowerCase().includes(q) ||
        ride.destination.toLowerCase().includes(q) ||
        ride.driver.name.toLowerCase().includes(q)
      );
      derivedTitle = 'Search Results';
    }
    // Range filter
    if (range === 'today') {
      filtered = filtered.filter(r => new Date(r.dateISO).toDateString() === now.toDateString());
      derivedTitle = 'Today';
    } else if (range === 'tomorrow') {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      filtered = filtered.filter(r => new Date(r.dateISO).toDateString() === tomorrow.toDateString());
      derivedTitle = 'Tomorrow';
    } else if (range === 'week') {
      const end = new Date(now);
      end.setDate(end.getDate() + 7);
      filtered = filtered.filter(r => {
        const d = new Date(r.dateISO);
        return d > new Date(now.toDateString()) && d <= end;
      });
      derivedTitle = 'This Week';
    }

    // Preset: nearby
    const preset = params.preset as string | undefined;
    if (preset === 'nearby') {
      filtered = filtered.filter(r => (typeof r.distanceKm === 'number' ? r.distanceKm <= 15 : false));
      derivedTitle = 'Nearby';
    }

    // Numeric filters
    const maxPriceParam = params.maxPrice ? Number(params.maxPrice) : undefined;
    if (!Number.isNaN(maxPriceParam) && typeof maxPriceParam === 'number') {
      filtered = filtered.filter(r => r.price <= (maxPriceParam as number));
      if (!q && !preset && !range) derivedTitle = `Under $${maxPriceParam}`;
    }

    const minSeatsParam = params.minSeats ? Number(params.minSeats) : undefined;
    if (!Number.isNaN(minSeatsParam) && typeof minSeatsParam === 'number') {
      filtered = filtered.filter(r => r.seatsLeft >= (minSeatsParam as number));
    }

    const verifiedParam = (params.verified as string) === 'true';
    if (verifiedParam) {
      filtered = filtered.filter(r => r.driver.verified);
    }

    const maxDistanceParam = params.maxDistanceKm ? Number(params.maxDistanceKm) : undefined;
    if (!Number.isNaN(maxDistanceParam) && typeof maxDistanceParam === 'number') {
      filtered = filtered.filter(r => (typeof r.distanceKm === 'number' ? r.distanceKm <= (maxDistanceParam as number) : true));
    }

    // Quick filters (local)
    quickFilters.forEach((f) => {
      switch (f) {
        case 'week': {
          const end = new Date(now);
          end.setDate(end.getDate() + 7);
          filtered = filtered.filter(r => {
            const d = new Date(r.dateISO);
            return d > new Date(now.toDateString()) && d <= end;
          });
          break;
        }
        case 'seats2+':
          filtered = filtered.filter(r => r.seatsLeft >= 2);
          break;
        case 'under25':
          filtered = filtered.filter(r => r.price <= 25);
          break;
        case 'verified':
          filtered = filtered.filter(r => r.driver.verified);
          break;
      }
    });

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      return new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime(); // soonest
    });

    return { title: derivedTitle, list: sorted };
  }, [rides, params, range, quickFilters, sortBy, role, myRequests, profile.id]);

  const [view, setView] = useState<'list' | 'map'>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Initialize role based on last used on Results screen
  useEffect(() => {
    const last = lastRoleByScreen?.results;
    if (last && last !== role) {
      setRole(last);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const FiltersBar = useCallback(() => (
    <View style={{ backgroundColor: colors.background, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
      {/* Compact filter chips row */}
      <View style={{ paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[
          { id: 'seats2+', label: '2+ Seats', icon: 'people' as const },
          { id: 'verified', label: 'Verified', icon: 'checkmark-circle' as const },
          { id: 'under25', label: 'Under $25' },
          { id: 'week', label: 'This Week' },
        ].map(opt => {
          const active = quickFilters.has(opt.id);
          return (
            <Pressable
              key={opt.id}
              onPress={async () => {
                await Haptics.selectionAsync();
                setQuickFilters(prev => { const next = new Set(prev); next.has(opt.id) ? next.delete(opt.id) : next.add(opt.id); return next; });
              }}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999,
                backgroundColor: active ? (colors.primary + '15') : (colors.surface),
                borderWidth: StyleSheet.hairlineWidth, borderColor: active ? (colors.primary + '50') : colors.border,
                shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }
              }}
            >
              {!!opt.icon && <Ionicons name={opt.icon} size={14} color={active ? colors.primary : colors.textSecondary} style={{ marginRight: 4 }} />}
              <Text style={{ fontWeight: '700', color: active ? colors.primary : colors.textSecondary }}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {/* Subtle result count */}
      <View style={{ paddingHorizontal: 16, paddingTop: 6 }}>
        <Text style={{ color: colors.textSecondary }}>
          {(() => {
            const preset = params.preset as string | undefined;
            if (preset === 'nearby') return `${list.length} near you`;
            if (range === 'today') return `${list.length} today`;
            if (range === 'tomorrow') return `${list.length} tomorrow`;
            if (range === 'week') return `${list.length} this week`;
            if ((params.q as string)?.trim()) return `${list.length} matching search`;
            return `${list.length} results`;
          })()}
        </Text>
      </View>
    </View>
  ), [colors.background, colors.border, colors.primary, colors.surface, colors.textSecondary, list.length, quickFilters, setQuickFilters, range]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Fixed header + mode toggle under header */}
      <AppHeader title={`${title} Rides`} showRoleToggle />

      {/* Floating List/Map toggle */}
      <View style={{ position: 'absolute', right: 16, top: 58, zIndex: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 4, borderRadius: 16, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }}>
          {(['list','map'] as const).map(mode => {
            const active = view === mode;
            return (
              <Pressable
                key={mode}
                onPress={async () => { await Haptics.selectionAsync(); setView(mode); }}
                style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: active ? colors.primary : 'transparent' }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={{ fontWeight: '700', color: active ? '#fff' : colors.textSecondary }}>{mode === 'list' ? 'List' : 'Map'}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {view === 'list' ? (
        <FlatList
          ListHeaderComponent={<FiltersBar />}
          stickyHeaderIndices={[0]}
          data={list.slice(0, pageSize)}
          renderItem={({ item }) => (
            <RideCardCompact
              ride={item}
              onPress={() => router.push(`/(tabs)/ride/${item.id}?from=results`)}
              onSaveToggle={() => toggleSaveRide(item.id)}
            />
          )}
          keyExtractor={(x) => String(x.id)}
          removeClippedSubviews
          contentContainerStyle={{ paddingVertical: 12, paddingBottom: bottomContentPadding(insets) }}
          scrollIndicatorInsets={bottomScrollIndicators(insets)}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (pageSize < list.length) setPageSize(prev => Math.min(prev + 20, list.length));
          }}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={10}
          updateCellsBatchingPeriod={40}
          getItemLayout={(_, index) => ({ length: 112, offset: (112 + 12) * index, index })}
          ListEmptyComponent={
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <SectionHeader title="No results" />
              <Text style={{ color: colors.textSecondary, marginTop: 6 }}>Try adjusting your filters</Text>
            </View>
          }
        />
      ) : (
        <View style={{ flex: 1 }}>
          {/* Filters bar above map */}
          <FiltersBar />
          <MapView
            provider={PROVIDER_DEFAULT}
            style={{ flex: 1 }}
            initialRegion={{
              latitude: 44.65,
              longitude: -63.57,
              latitudeDelta: 0.6,
              longitudeDelta: 0.6,
            }}
          >
            {list.slice(0, 60).map(ride => {
              const from = DEMO_PLACES.find(p => p.name.toLowerCase() === ride.origin.toLowerCase());
              const lat = from?.lat ?? 44.65 + Math.random() * 0.5 - 0.25;
              const lng = from?.lng ?? -63.57 + Math.random() * 0.5 - 0.25;
              return (
                <Marker
                  key={ride.id}
                  coordinate={{ latitude: lat, longitude: lng }}
                  title={`${ride.origin} → ${ride.destination}`}
                  description={`$${ride.price} • ${new Date(ride.dateISO).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}
                  pinColor={role === 'driver' ? (selectedId === ride.id ? '#F59E0B' : '#FBBF24') : (selectedId === ride.id ? '#2563EB' : '#3B82F6')}
                  onPress={() => {
                    setSelectedId(ride.id);
                    router.push(`/(tabs)/ride/${ride.id}?from=results`)
                  }}
                />
              );
            })}
          </MapView>
          {/* bottom spacer to avoid tab overlap */}
          <View pointerEvents="none" style={{ height: bottomContentPadding(insets, 8) }} />
        </View>
      )}
      {/* Bottom fade overlay removed per user request */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 16, fontWeight: '700' },
});
