import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { MotiView } from 'moti';
import { AppHeader } from '../../components/ui/AppHeader';
import { useTheme } from '../../hooks/useTheme';
import { useStore } from '../../store';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { LinearGradient } from 'expo-linear-gradient';
import { useToastStore } from '../../lib/smartToast';

export default function ThemeScreen() {
  const router = useRouter();
  const { colors, isDark, setTheme, userTheme } = useTheme();
  const updateProfile = useStore(s => s.updateProfile);
  const { showToast } = useToastStore();
  const [pending, setPending] = useState<'light' | 'dark'>(userTheme === 'system' ? 'light' : (userTheme as 'light' | 'dark'));

  const options: Array<{ label: string; value: 'light' | 'dark'; icon: keyof typeof Ionicons.glyphMap }> = [
    { label: 'Light', value: 'light', icon: 'sunny' },
    { label: 'Dark', value: 'dark', icon: 'moon' },
  ];

  const onPick = async (value: 'light' | 'dark') => {
    // Apply immediately, no separate Apply button
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    setPending(value);
    setTheme(value);
    updateProfile({ theme: value });
    try {
      showToast?.({ type: 'success', title: 'Theme applied', message: value === 'light' ? 'Light mode is on' : 'Dark mode is on' });
    } catch {}
  };

  const isLight = pending === 'light';

  return (
    <View style={{ flex: 1 }}>
      {/* Background gradient reacting to pending theme */}
      <LinearGradient
        colors={isLight ? ['#FFFFFF', '#F9FAFB'] : ['#0B0C10', '#111827']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />

  <AppHeader title="Theme" onBack={() => router.back()} showRoleToggle={false} />

      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 }}>
        {/* Role toggle removed as requested */}

        {/* Theme Mode Selector */}
        <Text style={{ color: '#6B7280', marginBottom: 8, fontWeight: '700' }}>Appearance</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 28 }}>
          <Pressable
            onPress={() => onPick('light')}
            accessibilityRole="button"
            style={{ padding: 12, borderRadius: 999, backgroundColor: isLight ? '#FEF9C3' : '#1F2937', marginRight: 16, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 }}
          >
            <Ionicons name="sunny" size={22} color={isLight ? '#FACC15' : '#9CA3AF'} />
          </Pressable>
          <Pressable
            onPress={() => onPick('dark')}
            accessibilityRole="button"
            style={{ padding: 12, borderRadius: 999, backgroundColor: !isLight ? '#3B82F6' : '#1F2937', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 }}
          >
            <Ionicons name="moon" size={22} color={!isLight ? '#fff' : '#9CA3AF'} />
          </Pressable>
        </View>

        {/* Apply button removed — theme applies immediately on selection; preview removed for a cleaner screen */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
});
