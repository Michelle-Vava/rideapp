import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, RefreshControl, LayoutAnimation, Platform, UIManager } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/ui/AppHeader';
import { Swipeable } from 'react-native-gesture-handler';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';
import { ConfirmationModal } from '../../components/ui/ConfirmationModal';

export default function NotificationsScreen() {
  const { colors, isDark } = useTheme();
  const notifications = useStore(s => s.notifications);
  const firstRun = useStore(s => s.firstRun);
  const seedNotificationsMock = useStore(s => s.seedNotificationsMock);
  const markAll = useStore(s => s.markAllNotificationsRead);
  const clearAll = useStore(s => s.clearNotifications);
  const markRead = useStore(s => s.markNotificationRead);
  const removeOne = useStore(s => s.removeNotification);
  const setVisited = useStore(s => s.setVisitedNotificationsNow);
  const lastVisited = useStore(s => s.lastVisitedNotificationsAt);
  const [refreshing, setRefreshing] = useState(false);
  const selectionIds = useStore(s => s.notificationsSelection || []);
  const setSelection = useStore(s => s.setNotificationsSelection);
  const clearSelection = useStore(s => s.clearNotificationsSelection);
  const selected = useMemo(() => new Set(selectionIds), [selectionIds]);
  const [tab, setTab] = useState<'all' | 'rides' | 'messages' | 'payouts'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      // mark visit time when leaving screen
      setVisited();
    };
  }, [setVisited]);

  // Auto-seed demo notifications on fresh installs where none exist yet
  useEffect(() => {
    if (firstRun && (!notifications || notifications.length === 0)) {
      try { seedNotificationsMock(); } catch {}
    }
    // We intentionally exclude seedNotificationsMock from deps to avoid re-calls
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstRun, notifications?.length]);

  const onRefresh = useCallback(() => {
    // In a real app you'd refetch from backend. Here just simulate.
    setRefreshing(true);
    setTimeout(() => { setRefreshing(false); }, 700);
  }, []);

  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      try { UIManager.setLayoutAnimationEnabledExperimental(true); } catch {}
    }
  }, []);

  const animate = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

  const categorize = (n: { title: string; message?: string }) => {
    const t = `${n.title} ${n.message || ''}`.toLowerCase();
    if (/message|chat|dm/.test(t)) return 'messages' as const;
    if (/payment|paid|payout|earning|charge|refund|receipt/.test(t)) return 'payouts' as const;
    if (/ride|trip|driver|passenger|seat|request|approve|deny|enroute|completed|cancel/.test(t)) return 'rides' as const;
    return 'other' as const;
  };

  const filtered = useMemo(() => {
    if (tab === 'all') return notifications;
    return notifications.filter(n => categorize(n) === tab);
  }, [notifications, tab]);

  const { unread, read } = useMemo(() => {
    return {
      unread: filtered.filter(n => !n.read),
      read: filtered.filter(n => n.read),
    };
  }, [filtered]);

  const data = useMemo(() => {
    const list: any[] = [];
    if (unread.length) list.push({ type: 'section', key: 'unread', title: 'Unread' });
    list.push(...unread.map(n => ({ type: 'item', key: n.id, item: n })));
    if (read.length) list.push({ type: 'section', key: 'read', title: 'Earlier' });
    list.push(...read.map(n => ({ type: 'item', key: n.id, item: n })));
    if (!filtered.length) list.push({ type: 'empty', key: 'empty' });
    return list;
  }, [unread, read, filtered.length]);

  return (
    <SafeAreaView edges={['top','left','right']} style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Fixed header */}
      <AppHeader title="Notifications" showRoleToggle={false} onBack={() => router.back()} rightAccessory={null} />
      {/* Category Tabs */}
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <SegmentedControl
          options={[
            { label: 'All', value: 'all' },
            { label: 'Rides', value: 'rides' },
            { label: 'Messages', value: 'messages' },
            { label: 'Payouts', value: 'payouts' },
          ]}
          value={tab}
          onChange={async (v) => { setTab(v as any); try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {} }}
        />
      </View>
      {/* Thin toolbar */}
      <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8, flexDirection: 'row', gap: 12 }}>
        {selected.size > 0 ? (
          <>
            <Pressable
              onPress={() => {
                animate();
                selected.forEach(id => markRead(id));
                clearSelection();
              }}
              style={({ pressed }) => ([{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.primary, backgroundColor: pressed ? colors.primary : 'transparent' }])}
            >
              <Text style={{ fontWeight: '800', color: colors.primary }}>Mark selected read ({selected.size})</Text>
            </Pressable>
            <Pressable
              onPress={() => setSelection(unread.map(u => u.id))}
              style={{ width: 54, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}
              accessibilityLabel="Select all unread"
            >
              <Ionicons name="checkmark-done" size={18} color={colors.textSecondary} />
            </Pressable>
            <Pressable
              onPress={() => clearSelection()}
              style={{ width: 54, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}
              accessibilityLabel="Clear selection"
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </>
        ) : null}
      </View>
  <MotiView key={tab} from={{ opacity: 0, translateY: 6 }} animate={{ opacity: 1, translateY: 0 }} transition={{ type: 'timing', duration: 180 }} style={{ flex: 1 }}>
      <FlatList
        data={data}
        keyExtractor={(i) => i.key}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: bottomContentPadding(useSafeAreaInsets(), 16) }}
        scrollIndicatorInsets={bottomScrollIndicators(useSafeAreaInsets())}
        renderItem={({ item }) => {
          if (item.type === 'section') {
            return (
              <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>{item.title}</Text>
              </View>
            );
          }
          if (item.type === 'empty') {
            return (
              <View style={{ marginTop: 40, paddingHorizontal: 16 }}>
                <LinearGradient
                  colors={isDark ? [colors.surface, colors.surface] : ['#fdf2f8', '#eff6ff']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}
                >
                  <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primary + '20', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="checkmark-done-circle" size={28} color={colors.primary} />
                  </View>
                  <Text style={{ marginTop: 14, fontSize: 16, fontWeight: '800', color: colors.text }}>You're all caught up!</Text>
                  <Text style={{ marginTop: 6, fontSize: 13, color: colors.textSecondary, textAlign: 'center' }}>
                    {tab === 'all' ? 'Activity like ride approvals or new messages will appear here.'
                      : tab === 'rides' ? 'Ride activity will show up here when available.'
                      : tab === 'messages' ? 'New messages from drivers or passengers will show here.'
                      : 'Payouts and transaction updates will appear here when available.'}
                  </Text>
                  <Pressable onPress={() => router.navigate('/(tabs)/trips')} style={{ marginTop: 12, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.primary + '15' }}>
                    <Text style={{ color: colors.primary, fontWeight: '800' }}>View trips</Text>
                  </Pressable>
                  {/* Dev seeding button removed: demo notifications are auto-seeded; payouts included */}
                </LinearGradient>
              </View>
            );
          }
          const n = item.item;
          const accent = n.type === 'success' ? colors.success || colors.primary : n.type === 'warning' ? colors.warning || '#f59e0b' : colors.primary;
          const isNew = lastVisited ? new Date(n.createdAt).getTime() > new Date(lastVisited).getTime() : true;
          const highlightStyle = !n.read && isNew ? { borderColor: accent, shadowColor: accent, shadowOpacity: 0.15, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6 } : {};
          const RightActions = () => (
            <Pressable
              onPress={() => { if (!n.read) { animate(); markRead(n.id); } }}
              style={{ backgroundColor: accent, justifyContent: 'center', alignItems: 'flex-start', paddingHorizontal: 20, marginTop: 12, borderRadius: 14 }}
              accessibilityLabel="Mark read"
            >
              <Text style={{ color: '#fff', fontWeight: '800' }}>Mark
              {'\n'}Read</Text>
            </Pressable>
          );
          const goToDetail = () => {
            const t = `${n.title} ${n.message || ''}`.toLowerCase();
            // Heuristics to deep link to appropriate screen
            if (/payout|earning|deposit/.test(t)) {
              router.push('/about/terms'); // Placeholder: route to payouts/summary screen when available
              return;
            }
            const rideMatch = t.match(/ride[_\s-]?([a-z0-9]+)/i);
            if (rideMatch) {
              router.push(`/(tabs)/ride/${rideMatch[1]}`);
              return;
            }
            if (/message|chat/.test(t)) {
              router.push('/(tabs)/trips');
              return;
            }
            router.push('/(tabs)/trips');
          };
          const confirmDelete = () => setConfirmDeleteId(n.id);
          return (
            <Swipeable renderRightActions={RightActions} overshootRight={false} onSwipeableOpen={() => { if (!n.read) { animate(); markRead(n.id); } }}>
              <View style={{ marginHorizontal: 16, marginTop: 12 }}>
                <Pressable
                  onPress={() => {
                    if (selected.size > 0) {
                      const next = new Set(selected);
                      if (next.has(n.id)) next.delete(n.id); else next.add(n.id);
                      setSelection(Array.from(next));
                    } else {
                      if (!n.read) { animate(); markRead(n.id); }
                      goToDetail();
                    }
                  }}
                  onLongPress={() => { if (selected.size === 0) setSelection([n.id]); }}
                  style={{ padding: 14, borderRadius: 14, backgroundColor: n.read ? colors.surface : (colors.primary + '12'), borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, flexDirection: 'row', gap: 12, ...highlightStyle, ...(selected.has(n.id) ? { backgroundColor: colors.primary + '25' } : {}) }}
                  accessibilityRole="button"
                >
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: accent + '25', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={n.type === 'warning' ? 'alert' : n.type === 'success' ? 'checkmark-circle' : 'information-circle'} size={18} color={accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', color: colors.text, fontSize: 14 }} numberOfLines={2}>{n.title}</Text>
                    {!!n.message && <Text style={{ marginTop: 4, fontSize: 13, color: colors.textSecondary }} numberOfLines={3}>{n.message}</Text>}
                    <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {!n.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: accent }} />}
                      {isNew && <Text style={{ fontSize: 10, fontWeight: '800', color: accent }}>NEW</Text>}
                      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textSecondary }}>
                        {timeAgo(n.createdAt)}
                      </Text>
                    </View>
                  </View>
                  <Pressable onPress={confirmDelete} accessibilityLabel="Delete notification" style={{ padding: 4, alignSelf: 'flex-start' }}>
                    <Ionicons name="trash" size={16} color={colors.textSecondary} />
                  </Pressable>
                </Pressable>
              </View>
            </Swipeable>
          );
        }}
      />
      </MotiView>
      <ConfirmationModal
        visible={!!confirmDeleteId}
        title="Delete notification?"
        message="This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => { if (confirmDeleteId) { animate(); removeOne(confirmDeleteId); } }}
        onClose={() => setConfirmDeleteId(null)}
      />
    </SafeAreaView>
  );
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = 60 * 1000;
  const hr = 60 * min;
  const day = 24 * hr;
  if (diff < min) return 'Just now';
  if (diff < hr) return `${Math.floor(diff / min)}m ago`;
  if (diff < day) return `${Math.floor(diff / hr)}h ago`;
  return `${Math.floor(diff / day)}d ago`;
}
