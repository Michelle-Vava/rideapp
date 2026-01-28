// app/search/index.tsx
import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/ui/AppHeader';
import { ScreenLayout } from '../../components/ui';
import { SearchBar } from '../../components/ui/SearchBar';
import { FilterChips } from '../../components/ui/FilterChips';
import { SectionHeader } from '../../components/SectionHeader';
import * as Haptics from 'expo-haptics';

const filterOptions = [
  { id: 'week', label: 'This Week', icon: 'calendar' as const },
  { id: 'seats2+', label: '2+ Seats', icon: 'people' as const },
  { id: 'under25', label: 'Under $25', icon: 'cash' as const },
  { id: 'verified', label: 'Verified', icon: 'checkmark-circle' as const },
];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [q, setQ] = useState('');
  const [active, setActive] = useState<Set<string>>(new Set());

  const pills = useMemo(() => Array.from(active).map(id => ({ id, label: filterOptions.find(o => o.id === id)?.label || id })), [active]);

  const buildResultsUrl = () => {
    const params: Record<string, string> = {};
    if (q.trim()) params.q = q.trim();
  if (active.has('week')) params.range = 'week';
    if (active.has('seats2+')) params.minSeats = '2';
    if (active.has('under25')) params.maxPrice = '25';
    if (active.has('verified')) params.verified = 'true';
    const query = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
    return `/(tabs)/results${query ? `?${query}` : ''}`;
  };

  return (
    <ScreenLayout header={<AppHeader title="Search rides" onBack={() => router.back()} />}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <SearchBar
          value={q}
          onChange={setQ}
          onSubmit={async () => { await Haptics.selectionAsync(); router.push(buildResultsUrl()); }}
          placeholder="Search rides, cities, or drivers..."
        />
      </View>
      <View style={{ paddingVertical: 8 }}>
        <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
          <SectionHeader title="Filters" />
        </View>
        <View style={{ paddingHorizontal: 16 }}>
        <FilterChips
          options={filterOptions}
          active={active}
          onToggle={(id) => setActive(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; })}
        />
        </View>
      </View>
      {pills.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 8 }}>
          {pills.map(p => (
            <Pressable key={p.id} onPress={() => setActive(prev => { const n = new Set(prev); n.delete(p.id); return n; })} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface + '80' }}>
              <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>{p.label}</Text>
              <Text style={{ color: colors.textSecondary }}>×</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => setActive(new Set())} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.primary }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>Clear all</Text>
          </Pressable>
        </ScrollView>
      )}
      <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
        <Pressable onPress={async () => { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); router.push(buildResultsUrl()); }} style={{ backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '800' }}>See results</Text>
        </Pressable>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({});
