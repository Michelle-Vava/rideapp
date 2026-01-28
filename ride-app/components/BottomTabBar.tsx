// components/BottomTabBar.tsx
import React, { useState } from 'react';
import { View, Text, Pressable, Platform, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../theme/ThemeProvider';
import { CUSTOM_TABBAR_HEIGHT, roleAccent } from '../lib/ui';
import { computeTripCounts } from '../lib/tripMetrics';
import { useStore } from '../store';

const tabs = [
  { name: 'home', title: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { name: 'trips', title: 'Trips', icon: 'car-outline', activeIcon: 'car' },
  { name: 'profile', title: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const createTab = { name: 'create', title: 'Create', icon: 'add', activeIcon: 'add' };

export function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { theme, colors, tabIndicatorStyle, setTabIndicatorStyle } = useTheme();
  const pathname = usePathname?.() as string | undefined;
  // Read from theme context; default managed by ThemeProvider
  const ACTIVE_INDICATOR_STYLE: 'dot' | 'underline' = tabIndicatorStyle;
  const insets = useSafeAreaInsets();
  const [pressedTab, setPressedTab] = useState<string | null>(null);
  const [showTripsBreakdown, setShowTripsBreakdown] = useState(false);
  const tooltipTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const myRequests = useStore(s => s.myRequests);
  const profile = useStore(s => s.profile);
  const notifications = useStore(s => s.notifications);
  const role = useStore(s => s.role);
  const rides = useStore(s => s.rides);
  // Unified Trips badge count using shared metrics
  const counts = computeTripCounts(rides, myRequests as any, profile.id);
  const tripsBadgeCount = role === 'driver' ? counts.driver.total : counts.passenger.total;
  let profileBadgeCount = 0;
  // Profile badge: show count for unread notifications + an attention dot if safety contacts are empty
  const unread = (notifications || []).filter(n => !n.read).length;
  const needsSafety = (profile?.safetyContacts?.length || 0) === 0 ? 1 : 0;
  profileBadgeCount = unread + needsSafety;
  const TAB_BAR_HEIGHT = CUSTOM_TABBAR_HEIGHT; // keep in sync with shared constant
  // Place bar just above the iOS home indicator with a small breathing room
  const BOTTOM_OFFSET = (insets.bottom || 0) + 8;
  const accent = roleAccent(role);

  const handleTabPress = async (tab: typeof tabs[0]) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Use explicit paths to avoid ambiguity with root index vs tabs index
    const path = tab.name === 'home'
      ? '/(tabs)/home'
      : tab.name === 'trips'
        ? '/(tabs)/trips'
        : '/(tabs)/profile';
    router.navigate(path);
  };

  const handleTabLongPress = (tab: typeof tabs[0]) => {
    if (tab.name === 'trips') {
      setShowTripsBreakdown((v) => !v);
      // subtle haptic on show only
      if (!showTripsBreakdown) {
        Haptics.selectionAsync();
      }
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = setTimeout(() => setShowTripsBreakdown(false), 3500);
    } else {
      setShowTripsBreakdown(false);
    }
  };

  React.useEffect(() => {
    return () => {
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    };
  }, []);

  // Hide tooltip when navigating away
  React.useEffect(() => {
    setShowTripsBreakdown(false);
  }, [pathname]);

  const handleCreatePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push('/create');
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 40 }}
    >
      {/* Outside tap overlay for tooltip */}
      {showTripsBreakdown && (
        <Pressable
          onPress={() => setShowTripsBreakdown(false)}
          style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 50 }}
          pointerEvents={showTripsBreakdown ? 'auto' : 'none'}
        />
      )}
  {/* Enhanced Glassmorphism Tab Bar (slimmer) */}
      <MotiView
        from={{ translateY: 100, opacity: 0 }}
        animate={{ translateY: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: BOTTOM_OFFSET,
          borderRadius: 24,
          overflow: 'hidden',
          zIndex: 40,
          // Softer shadow per spec
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 14,
          elevation: 6,
        }}
      >
        <BlurView
          // Slightly softer blur/tint
          intensity={theme === 'dark' ? 42 : 64}
          tint={theme === 'dark' ? 'dark' : 'light'}
          style={{
            flexDirection: 'row',
            height: TAB_BAR_HEIGHT,
            paddingHorizontal: 10,
            paddingVertical: 6,
            alignItems: 'center',
            justifyContent: 'space-around',
            backgroundColor: Platform.OS === 'ios'
              ? 'transparent'
              : theme === 'dark'
                ? 'rgba(17, 24, 39, 0.82)'
                : 'rgba(255, 255, 255, 0.88)',
            borderWidth: 1,
            borderColor: theme === 'dark'
              ? 'rgba(255, 255, 255, 0.10)'
              : 'rgba(0, 0, 0, 0.06)',
          }}
        >
          {tabs.map((tab, index) => {
            const routeIndex = state.routes.findIndex(route => route.name === tab.name);
            const isFocused = state.index === routeIndex;

            return (
              <Pressable
                key={tab.name}
                onPress={() => handleTabPress(tab)}
                onLongPress={() => { setTabIndicatorStyle(ACTIVE_INDICATOR_STYLE === 'dot' ? 'underline' : 'dot'); handleTabLongPress(tab); }}
                onPressIn={() => setPressedTab(tab.name)}
                onPressOut={() => setPressedTab(null)}
                accessible={true}
                accessibilityRole="tab"
                accessibilityLabel={tab.title}
                accessibilityHint={`Navigate to ${tab.title} screen`}
                accessibilityState={{ selected: isFocused }}
                android_ripple={{ color: (accent + '22') as any, radius: 40, borderless: false }}
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 8,
                  borderRadius: 24,
                  backgroundColor: pressed ? (theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)') : 'transparent',
                })}
              >
                {/* Cross-platform opacity pulse overlay (iOS + Android parity) */}
                {(
                  <MotiView
                    animate={{ opacity: pressedTab === tab.name ? 1 : 0 }}
                    transition={{ type: 'timing', duration: 120 }}
                    style={{
                      position: 'absolute',
                      left: 6,
                      right: 6,
                      top: 6,
                      bottom: 6,
                      borderRadius: 18,
                      backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : (accent + '12'),
                    }}
                    pointerEvents="none"
                  />
                )}
                {/* Enhanced Icon Container */}
                <MotiView
                  animate={{
                    scale: isFocused ? 1.15 : 1,
                    translateY: isFocused ? -2 : 0,
                  }}
                  transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    marginTop: 4,
                    backgroundColor: isFocused ? accent + '24' : 'transparent',
                  }}
                >
                  <Ionicons
                    name={(isFocused ? tab.activeIcon : tab.icon) as any}
                    size={26}
                    color={isFocused ? accent : colors.textSecondary}
                  />
                  {/* Trips badge */}
                  {tab.name === 'trips' && tripsBadgeCount > 0 && (
                    <View style={{ position: 'absolute', top: -2, right: -2, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.error, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{Math.min(99, tripsBadgeCount)}</Text>
                    </View>
                  )}
                  {/* Profile badge */}
                  {tab.name === 'profile' && profileBadgeCount > 0 && (
                    <View style={{ position: 'absolute', top: -2, right: -2, minWidth: 8, height: 16, borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                      {unread > 0 ? (
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{Math.min(99, unread)}</Text>
                      ) : (
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' }} />
                      )}
                    </View>
                  )}
                </MotiView>

                {/* Trips breakdown tooltip */}
                {tab.name === 'trips' && tripsBadgeCount > 0 && (
                  <MotiView
                    pointerEvents={showTripsBreakdown ? 'auto' : 'none'}
                    from={{ opacity: 0, translateY: 6 }}
                    animate={{ opacity: showTripsBreakdown ? 1 : 0, translateY: showTripsBreakdown ? 0 : 6 }}
                    transition={{ type: 'timing', duration: 180 }}
                    style={{ position: 'absolute', bottom: TAB_BAR_HEIGHT + 10, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, backgroundColor: theme === 'dark' ? 'rgba(17,24,39,0.95)' : '#fff', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, elevation: 6 }}
                  >
                    {/* Outside tap catcher */}
                    <Pressable onPress={() => setShowTripsBreakdown(false)} style={{ position: 'absolute', left: -1000, right: -1000, top: -1000, bottom: -1000 }} />
                    <Text style={{ fontSize: 11, fontWeight: '800', color: colors.text, marginBottom: 4 }}>Trips breakdown</Text>
                    {role === 'driver' ? (
                      <>
                        <Text style={{ fontSize: 11, color: colors.textSecondary }}>Pending requests: {counts.driver.requests}</Text>
                        <Text style={{ fontSize: 11, color: colors.textSecondary }}>Ongoing: {counts.driver.ongoing}</Text>
                        <Text style={{ fontSize: 11, color: colors.textSecondary }}>Completed: {counts.driver.completed}</Text>
                      </>
                    ) : (
                      <>
                        <Text style={{ fontSize: 11, color: colors.textSecondary }}>Pending: {counts.passenger.pending}</Text>
                        <Text style={{ fontSize: 11, color: colors.textSecondary }}>Ongoing: {counts.passenger.ongoing}</Text>
                        <Text style={{ fontSize: 11, color: colors.textSecondary }}>Completed: {counts.passenger.completed}</Text>
                      </>
                    )}
                  </MotiView>
                )}
                
                {/* Enhanced Label */}
                <MotiView
                  animate={{
                    opacity: isFocused ? 1 : 0.75,
                    scale: isFocused ? 1.03 : 0.96,
                  }}
                  transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      paddingBottom: 6,
                      fontWeight: isFocused ? '800' : '600',
                      color: isFocused ? accent : colors.textSecondary,
                      letterSpacing: 0.3,
                    }}
                  >
                    {tab.title}
                  </Text>
                </MotiView>

                {/* Active Indicator: dot or underline */}
                {isFocused && (
                  ACTIVE_INDICATOR_STYLE === 'dot' ? (
                    <MotiView
                      from={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                      style={{
                        position: 'absolute',
                        top: 2,
                        width: 7,
                        height: 7,
                        borderRadius: 3.5,
                        backgroundColor: accent,
                      }}
                    />
                  ) : (
                    <MotiView
                      from={{ opacity: 0, scaleX: 0.6 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      transition={{ type: 'timing', duration: 180 }}
                      style={{
                        position: 'absolute',
                        bottom: 4,
                        width: 24,
                        height: 3,
                        borderRadius: 2,
                        backgroundColor: accent,
                      }}
                    />
                  )
                )}
              </Pressable>
            );
          })}
        </BlurView>
      </MotiView>

      {/* FAB removed: use per-screen CreateFab */}
    </View>
  );
}