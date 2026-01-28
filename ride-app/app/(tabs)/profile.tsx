import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Share, Linking, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding } from '../../lib/ui';
import { AppHeader } from '../../components/ui/AppHeader';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { useStore, DEMO_MODE } from '../../store';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { BottomSheet } from '../../components/ui/BottomSheet';
// Removed SegmentedControl in favor of compact pill toggle
import { useTheme } from '../../hooks/useTheme';
import { SavedRoute } from '../../types/models';
import { toastThenGo } from '../../utils/flows';
import { useToastStore } from '../../lib/smartToast';
import Constants from 'expo-constants';
import { ScreenLayout } from '../../components/ui';
import { passengerImpactStats, driverDailyStats } from '../../lib/stats';

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, isDark, userTheme } = useTheme();
  // Brand accents (scoped to Profile so we don't disrupt the rest of the app)
  const BRAND_YELLOW = '#FFD447';
  const BRAND_BLUE = '#2A7DE1';
  const BRAND_DARK = '#1E1E1E';
  const insets = useSafeAreaInsets();
  const profile = useStore((state) => state.profile);
  const rides = useStore((state) => state.rides);
  const notifications = useStore((s) => s.notifications);
  const role = useStore((state) => state.role);
  // Removed saved routes display from Profile per request
  const updateProfile = useStore((state) => state.updateProfile);
  const setRole = useStore((state) => state.setRole);
  const resetToLanding = useStore((state) => state.resetToLanding);
  // Removed What's New surface from Profile per request
  // Removed export/reset data per request
  
  const [name, setName] = useState(profile.name);
  const [sosMessage, setSosMessage] = useState(profile.sosMessage);
  const [editing, setEditing] = useState(false);
  // Theme selection is now a dedicated screen; bottom sheet removed
  const [showSafetySheet, setShowSafetySheet] = useState(false);
  const [showSosSheet, setShowSosSheet] = useState(false);
  const [newContact, setNewContact] = useState<{ name: string; phone?: string; email?: string }>({ name: '', phone: '', email: '' });
  const contacts = profile.safetyContacts;
  const canAdd = useMemo(() => newContact.name.trim().length > 0 && ((newContact.phone || '').length > 0 || (newContact.email || '').length > 0), [newContact]);

  const handleSave = () => {
    const trimmedName = (name || '').trim();
    const trimmedSos = (sosMessage || '').trim();
    if (trimmedName.length === 0) {
      const { showToast } = useToastStore.getState();
      showToast({ type: 'error', title: 'Name required', message: 'Please enter your name.', duration: 2500 });
      return;
    }
    updateProfile({ name: trimmedName, sosMessage: trimmedSos });
    setEditing(false);
    const { showToast } = useToastStore.getState();
    showToast({ type: 'success', title: 'Profile updated', message: 'Your changes have been saved.', duration: 1600 });
  };

  // Keep local edit fields in sync with store
  useEffect(() => {
    if (editing) {
      setName(profile.name || '');
      setSosMessage(profile.sosMessage || '');
    }
  }, [editing]);
  useEffect(() => {
    if (!editing) {
      if (name !== profile.name) setName(profile.name || '');
      if (sosMessage !== profile.sosMessage) setSosMessage(profile.sosMessage || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.name, profile.sosMessage, editing]);

  const handleResetBeta = () => {
    const { showToast } = useToastStore.getState();
    showToast({
      type: 'warning',
      title: 'Reset Beta',
      message: 'This will clear beta data and return to landing.',
      duration: 7000,
      actionLabel: 'Reset',
      onAction: () => {
        resetToLanding();
        router.replace('/landing');
      },
      showProgress: true,
    });
  };

  // Build SOS message and quick actions
  const buildSosMessage = () => {
    const user = profile.name?.trim() || 'A RideSplit user';
    const base = profile.sosMessage?.trim() || 'I need help.';
    return `🚨 Emergency SOS\n\nFrom: ${user}\n\n${base}`;
  };
  const sendSosSms = async (phone: string) => {
    const msg = encodeURIComponent(buildSosMessage());
    await openSafeUrl(`sms:${encodeURIComponent(phone)}?body=${msg}`);
  };
  const sendSosEmail = async (email: string) => {
    const subject = encodeURIComponent('Emergency SOS');
    const body = encodeURIComponent(buildSosMessage());
    await openSafeUrl(`mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`);
  };
  const shareSos = async () => {
    try {
      const message = buildSosMessage();
      await Share.share({ message });
    } catch (e) {
      await Clipboard.setStringAsync(buildSosMessage());
      const { showToast } = useToastStore.getState();
      showToast({ type: 'info', title: 'Copied', message: 'SOS message copied to clipboard.', duration: 4000 });
    }
  };

  // Safe external link/opener with graceful fallback
  const openSafeUrl = async (url: string, fallbackUrl?: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return;
      }
      if (fallbackUrl) {
        const fallbackSupported = await Linking.canOpenURL(fallbackUrl);
        if (fallbackSupported) {
          await Linking.openURL(fallbackUrl);
          return;
        }
      }
      // As last resort, copy something useful to clipboard
      const copyValue = url.startsWith('mailto:') ? 'support@example.com' : (fallbackUrl || url);
      await Clipboard.setStringAsync(copyValue);
      const { showToast } = useToastStore.getState();
      showToast({ type: 'warning', title: 'Link unavailable', message: 'Address copied to clipboard.', duration: 4000 });
    } catch (e) {
      const copyValue = url.startsWith('mailto:') ? 'support@example.com' : (fallbackUrl || url);
      await Clipboard.setStringAsync(copyValue);
      const { showToast } = useToastStore.getState();
      showToast({ type: 'error', title: 'Unable to open link', message: 'Copied the address to clipboard.', duration: 5000 });
    }
  };

  const ProfileRow = ({ icon, title, subtitle, onPress }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress?: () => void;
  }) => (
    <Pressable onPress={onPress}>
      <Card 
        style={[
          styles.profileRow,
          { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }
        ]}
      >
      <View style={styles.iconContainer}>
        <Ionicons 
          name={icon} 
          size={20} 
          color={isDark ? colors.primary : colors.primary} 
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={[
          styles.rowTitle,
          { color: isDark ? colors.textPriDark : colors.textPriLight }
        ]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[
            styles.rowSubtitle,
            { color: isDark ? colors.textSecDark : colors.textSecLight }
          ]}>
            {subtitle}
          </Text>
        )}
      </View>
      <Ionicons 
        name="chevron-forward" 
        size={16} 
        color={isDark ? colors.textSecDark : colors.textSecLight} 
      />
    </Card>
    </Pressable>
  );

  // Simple stats derived from rides
  const joinedCompleted = useMemo(() =>
    rides.filter(r => r.status === 'completed' && (r.passengers || []).some(p => p.id === profile.id)).length
  , [rides, profile.id]);
  const offeredCompleted = useMemo(() =>
    rides.filter(r => r.status === 'completed' && r.driver?.id === profile.id).length
  , [rides, profile.id]);

  // Role-aware impact/earnings stats
  const passengerStats = useMemo(() => {
    if (role !== 'passenger') return null;
    return passengerImpactStats(rides as any, useStore.getState().myRequests, profile.id);
  }, [role, rides, profile.id]);
  const driverStats = useMemo(() => {
    if (role !== 'driver') return null;
    return driverDailyStats(rides as any, profile.id);
  }, [role, rides, profile.id]);

  // Lifetime aggregates & derived metrics
  const lifetime = useMemo(() => {
    const asDriver = rides.filter(r => r.driver?.id === profile.id);
    const asPassenger = rides.filter(r => (r.passengers || []).some(p => p.id === profile.id));
    const completedDriver = asDriver.filter(r => r.status === 'completed');
    const completedPassenger = asPassenger.filter(r => r.status === 'completed');
    const lifetimeEarnings = completedDriver.reduce((sum, r: any) => sum + ((r.passengers?.length || 0) * (r.price || 0)), 0);
    const lifetimeSeatsGiven = completedDriver.reduce((sum, r: any) => sum + (r.passengers?.length || 0), 0);
    const lifetimeSeatsTaken = completedPassenger.length; // 1 seat assumed per ride for passenger perspective
    const driverAvgRating = completedDriver.length > 0 ? (completedDriver.reduce((sum, r: any) => sum + (r.driver?.rating || 0), 0) / completedDriver.length) : 0;
    const passengerImpact = passengerImpactStats(rides as any, useStore.getState().myRequests, profile.id);
    return {
      lifetimeEarnings: Math.round(lifetimeEarnings),
      lifetimeSeatsGiven,
      lifetimeSeatsTaken,
      driverAvgRating: driverAvgRating ? driverAvgRating.toFixed(1) : '—',
      passengerCarbon: passengerImpact.carbonSavedKg,
      passengerSavings: passengerImpact.estimatedCostSaved,
      passengerTrips: passengerImpact.tripsCompleted,
    };
  }, [rides, profile.id]);

  const firstName = (profile.name || '').split(' ')[0] || 'there';
  const weeklyCompleted = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const isRecent = (r: any) => new Date(r.dateISO).getTime() >= sevenDaysAgo && r.status === 'completed';
    const asDriver = rides.filter(r => r.driver?.id === profile.id && isRecent(r)).length;
    const asPassenger = rides.filter(r => (r.passengers || []).some(p => p.id === profile.id) && isRecent(r)).length;
    return role === 'driver' ? asDriver : asPassenger;
  }, [rides, profile.id, role]);

  return (
    <>
    <ScreenLayout header={(
      // Move role toggle into the header for a clean, global control
      <AppHeader title="Profile" showRoleToggle />
    )}>

  {/* What's New removed from Profile */}

        {/* Greeting (polished): larger title, softer subtitle, tinted background */}
        <View style={{ borderRadius: 16, marginHorizontal: 4, marginBottom: 16, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: isDark ? '#1f2937' : '#e5e7eb' }}>
          <View style={{ padding: 14, backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight + 'AA', flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.greetingAvatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{profile.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: isDark ? colors.textPriDark : colors.textPriLight }}>Hey, {firstName} 👋</Text>
              <Text style={{ marginTop: 4, color: isDark ? colors.textSecDark : colors.textSecLight }}>
                {role === 'driver'
                  ? (weeklyCompleted > 0 ? `You’ve completed ${weeklyCompleted} ride${weeklyCompleted === 1 ? '' : 's'} as Driver this week` : 'You’re set to Driver today.')
                  : (weeklyCompleted > 0 ? `You’ve completed ${weeklyCompleted} ride${weeklyCompleted === 1 ? '' : 's'} as Passenger this week` : 'You’re set to Passenger today.')}
              </Text>
            </View>
          </View>
        </View>

        {/* Role toggle moved to header; remove inline control to reduce visual weight */}

        {/* Profile Card */}
        <Card style={[
          styles.profileCard,
          { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }
        ]}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {profile.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            {profile.verified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              </View>
            )}
          </View>
          
          <View style={styles.profileInfo}>
            {editing ? (
              <TextInput
                style={[
                  styles.nameInput,
                  { 
                    color: isDark ? colors.textPriDark : colors.textPriLight,
                    borderColor: isDark ? colors.borderDark : colors.borderLight
                  }
                ]}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={handleSave}
              />
            ) : (
              <Text style={[
                styles.profileName,
                { color: isDark ? colors.textPriDark : colors.textPriLight }
              ]}>
                {profile.name}
              </Text>
            )}
            
            <Text style={[
              styles.profileSubtitle,
              { color: isDark ? colors.textSecDark : colors.textSecLight }
            ]}>
              Beta Account {profile.verified && '• Verified'}
            </Text>

            {/* Non-interactive role badge and lightweight stats */}
            <View style={styles.metaRow}>
              <View style={[
                styles.roleBadge,
                { backgroundColor: colors.primary + '15', borderColor: colors.primary }
              ]} accessible accessibilityLabel={`${role === 'driver' ? 'Driver' : 'Passenger'}`}>
                <Ionicons name={role === 'driver' ? 'car-sport' : 'person'} size={12} color={colors.primary} />
                <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12, marginLeft: 6 }}>
                  {role === 'driver' ? 'Driver' : 'Passenger'}
                </Text>
              </View>
              <View style={styles.statsRow}>
                <View style={[styles.statPill, { backgroundColor: isDark ? '#0b1220' : '#EEF2FF' }]}>
                  <Ionicons name={role === 'driver' ? 'car' : 'walk'} size={12} color={isDark ? colors.textPriDark : colors.textPriLight} />
                  <Text style={[styles.statText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>
                    {role === 'driver' ? `Offered ${offeredCompleted}` : `Joined ${joinedCompleted}`}
                  </Text>
                </View>
                {role === 'driver' && driverStats && (
                  <View style={[styles.statPill, { backgroundColor: isDark ? '#0b1220' : '#EEF2FF' }]} accessibilityLabel={`Earnings today $${driverStats.earningsToday.toFixed(0)}`}>
                    <Ionicons name="cash" size={12} color={isDark ? colors.textPriDark : colors.textPriLight} />
                    <Text style={[styles.statText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>${driverStats.earningsToday.toFixed(0)}</Text>
                  </View>
                )}
                {role === 'passenger' && passengerStats && (
                  <View style={[styles.statPill, { backgroundColor: isDark ? '#0b1220' : '#EEF2FF' }]} accessibilityLabel={`Carbon saved ${passengerStats.carbonSavedKg} kilograms`}>
                    <Ionicons name="leaf" size={12} color={isDark ? colors.textPriDark : colors.textPriLight} />
                    <Text style={[styles.statText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>{passengerStats.carbonSavedKg}kg CO₂</Text>
                  </View>
                )}
                {role === 'passenger' && passengerStats && (
                  <View style={[styles.statPill, { backgroundColor: isDark ? '#0b1220' : '#EEF2FF' }]} accessibilityLabel={`Estimated cost saved $${passengerStats.estimatedCostSaved}`}>
                    <Ionicons name="wallet" size={12} color={isDark ? colors.textPriDark : colors.textPriLight} />
                    <Text style={[styles.statText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>${passengerStats.estimatedCostSaved}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          <Button
            label={editing ? 'Save' : 'Edit'}
            variant={editing ? 'primary' : 'outline'}
            onPress={editing ? handleSave : () => router.push('/profile/edit')}
            style={styles.editButton}
          />
        </Card>

        {/* Reputation (Driver-only) */}
        {role === 'driver' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>Reputation</Text>
            <Card style={[styles.roleCard, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight, borderRadius: 16 }]}>            
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '800' }}>Driver rating</Text>
                </View>
                <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '900' }}>{lifetime.driverAvgRating}</Text>
              </View>
              <View style={{ height: 1, backgroundColor: isDark ? colors.borderDark : colors.borderLight, marginVertical: 10 }} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={[styles.statPill, { backgroundColor: isDark ? '#0b1220' : '#EEF2FF' }]}>
                  <Ionicons name="car" size={12} color={isDark ? colors.textPriDark : colors.textPriLight} />
                  <Text style={[styles.statText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>Offered {offeredCompleted}</Text>
                </View>
                <View style={[styles.statPill, { backgroundColor: isDark ? '#0b1220' : '#EEF2FF' }]}>
                  <Ionicons name="walk" size={12} color={isDark ? colors.textPriDark : colors.textPriLight} />
                  <Text style={[styles.statText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>Joined {joinedCompleted}</Text>
                </View>
              </View>
            </Card>
          </View>
        )}

        {/* Performance (Stats) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>
            {role === 'driver' ? 'Your Performance' : 'Your Activity'}
          </Text>
          <Card style={[styles.roleCard, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight, borderRadius: 16 }]}>            
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {(() => {
                // Curate 4 tiles (2x2)
                const tiles = role === 'driver'
                  ? [
                      { label: 'Lifetime earnings', value: `$${lifetime.lifetimeEarnings}`, icon: 'cash' as const, tint: BRAND_YELLOW },
                      { label: 'Seats given', value: String(lifetime.lifetimeSeatsGiven), icon: 'people' as const, tint: BRAND_BLUE },
                      { label: 'Avg rating', value: String(lifetime.driverAvgRating), icon: 'star' as const, tint: '#F59E0B' },
                      { label: 'Rides offered', value: String(offeredCompleted), icon: 'car' as const, tint: colors.primary },
                    ]
                  : [
                      { label: 'Trips completed', value: String(lifetime.passengerTrips), icon: 'walk' as const, tint: colors.primary },
                      { label: 'CO₂ saved', value: `${lifetime.passengerCarbon}kg`, icon: 'leaf' as const, tint: '#22C55E' },
                      { label: 'Est. saved', value: `$${lifetime.passengerSavings}`, icon: 'wallet' as const, tint: BRAND_YELLOW },
                      { label: 'Rides joined', value: String(joinedCompleted), icon: 'swap-horizontal' as const, tint: BRAND_BLUE },
                    ];
                return tiles.slice(0, 4).map((t, i) => (
                  <AnimatedStat key={t.label} index={i} label={t.label} value={t.value} icon={t.icon} tint={t.tint} />
                ));
              })()}
            </View>
          </Card>
          <Pressable onPress={() => router.navigate('/stats')} style={{ marginTop: 10, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, borderColor: isDark ? colors.borderDark : colors.borderLight }}>
            <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '800' }}>View My Stats</Text>
          </Pressable>
        </View>
        {/* Settings */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? colors.textPriDark : colors.textPriLight }
          ]}>
            Settings
          </Text>

          {/* Default Role card replaced by hint to avoid duplication */}
          <Card style={[ styles.roleCard, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight } ]}>
            <Text style={[ styles.roleHint, { color: isDark ? colors.textSecDark : colors.textSecLight } ]}>
              Tip: You can switch your role anytime from the toggle above. Your home actions adapt.
            </Text>
          </Card>

          <ProfileRow
            icon="color-palette"
            title="Theme"
            subtitle={(userTheme === 'light' ? 'Light' : 'Dark')}
            onPress={() => router.push('/theme')}
          />

          {/* Manage Demo Data entry removed from UI */}

          <ProfileRow
            icon="shield-checkmark"
            title="Safety Contacts"
            subtitle={`${profile.safetyContacts.length} contact(s)`}
            onPress={() => setShowSafetySheet(true)}
          />

          <ProfileRow
            icon="warning"
            title="Emergency SOS"
            subtitle="Quickly alert your contacts"
            onPress={() => setShowSosSheet(true)}
          />
        </View>

        {/* SOS Message */}
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            { color: isDark ? colors.textPriDark : colors.textPriLight }
          ]}>
            Emergency SOS
          </Text>
          
          <Card style={[
            styles.sosCard,
            { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }
          ]}>
            <Text style={[
              styles.sosLabel,
              { color: isDark ? colors.textPriDark : colors.textPriLight }
            ]}>
              SOS Message
            </Text>
            {editing ? (
              <TextInput
                style={[
                  styles.sosInput,
                  { 
                    color: isDark ? colors.textPriDark : colors.textPriLight,
                    borderColor: isDark ? colors.borderDark : colors.borderLight
                  }
                ]}
                value={sosMessage}
                onChangeText={setSosMessage}
                placeholder="Emergency message"
                placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
                multiline
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={handleSave}
              />
            ) : (
              <Text style={[
                styles.sosText,
                { color: isDark ? colors.textSecDark : colors.textSecLight }
              ]}>
                {profile.sosMessage}
              </Text>
            )}
          </Card>
        </View>

        {/* Removed Saved Routes and Data sections per request */}

        {/* About navigation */}
        <View style={styles.section}>
          <ProfileRow
            icon="information-circle"
            title="About"
            subtitle="App info, privacy, terms, support"
            onPress={() => router.push('/about')}
          />
        </View>
      </ScreenLayout>

      {/* Theme bottom sheet removed; use the dedicated Theme screen at /theme */}

      {/* Safety Contacts Sheet */}
      <BottomSheet visible={showSafetySheet} onClose={() => setShowSafetySheet(false)} title="Safety Contacts">
        {/* Add form on top for quick access */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontWeight: '700', color: isDark ? colors.textPriDark : colors.textPriLight }}>Add Contact</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              style={[styles.input, { flex: 1, borderColor: isDark ? colors.borderDark : colors.borderLight, color: isDark ? colors.textPriDark : colors.textPriLight }]}
              placeholder="Name"
              placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
              value={newContact.name}
              onChangeText={(t) => setNewContact(s => ({ ...s, name: t }))}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              style={[styles.input, { flex: 1, borderColor: isDark ? colors.borderDark : colors.borderLight, color: isDark ? colors.textPriDark : colors.textPriLight }]}
              placeholder="Phone (optional)"
              placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
              keyboardType="phone-pad"
              value={newContact.phone}
              onChangeText={(t) => setNewContact(s => ({ ...s, phone: t }))}
            />
            <TextInput
              style={[styles.input, { flex: 1, borderColor: isDark ? colors.borderDark : colors.borderLight, color: isDark ? colors.textPriDark : colors.textPriLight }]}
              placeholder="Email (optional)"
              placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
              keyboardType="email-address"
              autoCapitalize="none"
              value={newContact.email}
              onChangeText={(t) => setNewContact(s => ({ ...s, email: t }))}
            />
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Pressable
              onPress={() => {
                const next = [...contacts, { name: newContact.name.trim(), phone: newContact.phone?.trim() || undefined, email: newContact.email?.trim() || undefined }];
                updateProfile({ safetyContacts: next });
                setNewContact({ name: '', phone: '', email: '' });
              }}
              disabled={!canAdd}
              accessibilityRole="button"
              style={({ pressed }) => ([
                { backgroundColor: canAdd ? colors.primary : (isDark ? '#374151' : '#E5E7EB'), paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, opacity: pressed ? 0.9 : 1 }
              ])}
            >
              <Text style={{ color: '#fff', fontWeight: '800' }}>Add Contact</Text>
            </Pressable>
          </View>
          <Text style={{ color: '#6b7280', fontSize: 12 }}>Provide at least a name and one way to reach them.</Text>
        </View>

        {/* List */}
        {contacts.length === 0 ? (
          <Text style={{ color: '#6b7280', marginTop: 12 }}>No contacts yet.</Text>
        ) : (
          <View style={{ marginTop: 12, gap: 8 }}>
            {contacts.map((c, idx) => (
                <View key={`${c.name || 'Contact'}_${idx}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 10, backgroundColor: isDark ? '#111827' : '#f9fafb' }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={{ fontWeight: '700', color: isDark ? colors.textPriDark : colors.textPriLight }}>{c.name || 'Emergency Contact'}</Text>
                  {!!c.phone && (
                    <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, fontSize: 12 }}>{c.phone}</Text>
                  )}
                  {!!c.email && (
                    <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, fontSize: 12 }}>{c.email}</Text>
                  )}
                </View>
                <Pressable
                  onPress={() => {
                    const next = contacts.filter((_, i) => i !== idx);
                    updateProfile({ safetyContacts: next });
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${c.name}`}
                  style={{ padding: 8 }}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </BottomSheet>

      {/* SOS Quick Actions */}
      <BottomSheet visible={showSosSheet} onClose={() => setShowSosSheet(false)} title="Emergency SOS">
        <View style={{ gap: 12 }}>
          <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Message Preview</Text>
          <View style={{ padding: 12, borderRadius: 10, backgroundColor: isDark ? '#111827' : '#F3F4F6' }}>
            <Text style={{ color: isDark ? colors.textSecDark : colors.textPriLight }}>{buildSosMessage()}</Text>
          </View>
          {contacts.length > 0 ? (
            <View style={{ gap: 8 }}>
              <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Send to contacts</Text>
              {contacts.map((c, idx) => (
                <View key={`sos_${idx}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 }}>
                  <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '600' }}>{c.name || 'Emergency Contact'}</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {!!c.phone && (
                      <Pressable onPress={() => sendSosSms(c.phone!)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: colors.primary + '15' }}>
                        <Text style={{ color: colors.primary, fontWeight: '700' }}>Text</Text>
                      </Pressable>
                    )}
                    {!!c.email && (
                      <Pressable onPress={() => sendSosEmail(c.email!)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: colors.primary + '15' }}>
                        <Text style={{ color: colors.primary, fontWeight: '700' }}>Email</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>Add safety contacts to quickly message them.</Text>
          )}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={shareSos} style={{ flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center', backgroundColor: colors.primary }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>Share</Text>
            </Pressable>
            <Pressable onPress={async() => { await Clipboard.setStringAsync(buildSosMessage()); const { showToast } = useToastStore.getState(); showToast({ type: 'success', title: 'Copied', message: 'Message copied.', duration: 2500 }); }} style={{ paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', backgroundColor: isDark ? '#374151' : '#E5E7EB' }}>
              <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '800' }}>Copy</Text>
            </Pressable>
          </View>
        </View>
      </BottomSheet>
    </>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    // bottom padding applied at runtime via helper
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  greetingAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    padding: 24,
    marginBottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 2,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  nameInput: {
    fontSize: 20,
    fontWeight: '600',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 6,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  statText: { fontSize: 12, fontWeight: '700', marginLeft: 6 },
  editButton: {
    paddingHorizontal: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  roleCard: {
    padding: 16,
    marginBottom: 8,
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  roleHint: {
    fontSize: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  rowSubtitle: {
    fontSize: 14,
  },
  sosCard: {
    padding: 16,
  },
  sosLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  sosText: {
    fontSize: 14,
    lineHeight: 20,
  },
  sosInput: {
    fontSize: 14,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  resetButton: {
    marginBottom: 8,
  },
  betaNote: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  emptyCard: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  routeCard: {
    padding: 16,
    marginBottom: 8,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  routeInfo: {
    flex: 1,
    marginRight: 12,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  routeDetail: {
    fontSize: 14,
    marginBottom: 2,
  },
  deleteButton: {
    padding: 8,
  },
  dataActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  dataButton: {
    flex: 1,
  },
  dataNote: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  optionLeft: { flexDirection: 'row', alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
});

function StatBlock({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={{ width: '47%', padding: 12, borderRadius: 14, backgroundColor: isDark ? '#111827' : '#F3F4F6', gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name={icon} size={14} color={colors.primary} />
        <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textSecondary }} numberOfLines={1}>{label}</Text>
      </View>
      <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>{value}</Text>
    </View>
  );
}

function AnimatedStat({ index, label, value, icon, tint }: { index: number; label: string; value: string; icon: keyof typeof Ionicons.glyphMap; tint: string }) {
  const { isDark, colors } = useTheme();
  return (
    <MotiView from={{ opacity: 0, translateY: 8 }} animate={{ opacity: 1, translateY: 0 }} transition={{ type: 'timing', duration: 240, delay: index * 80 }}
      style={{
        width: '48%',
        marginBottom: 10,
        padding: 14,
        borderRadius: 16,
        backgroundColor: isDark ? '#0b1220' : '#F9FAFB',
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: isDark ? '#1F2937' : '#E5E7EB'
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: tint + '22', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={14} color={tint} />
        </View>
        <Text style={{ marginLeft: 8, fontSize: 11, fontWeight: '700', color: colors.textSecondary }} numberOfLines={1}>{label}</Text>
      </View>
      <Text style={{ marginTop: 8, fontSize: 20, fontWeight: '800', color: colors.text }}>{value}</Text>
    </MotiView>
  );
}