import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { AppHeader } from '../../components/ui/AppHeader';
import { ScreenLayout, Card, ConfirmationModal, Button } from '../../components/ui';
import { useTheme } from '../../hooks/useTheme';
import { useStore } from '../../store';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useToastStore } from '../../lib/smartToast';

export default function DemoToolsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const reseed = useStore(s => s.resetDemoData);
  const clear = useStore(s => s.resetToLanding);
  const [confirm, setConfirm] = useState<null | 'reseed' | 'clear'>(null);
  const { showToast } = useToastStore.getState();

  const onReseed = async () => {
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
    reseed();
    showToast({ type: 'success', title: 'Demo reseeded', message: 'Fresh mock rides loaded.', duration: 1800 });
  };

  const onClear = async () => {
    try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch {}
    clear();
    showToast({ type: 'warning', title: 'Cleared', message: 'All demo content reset. Taking you to landing…', duration: 2200 });
    setTimeout(() => router.replace('/landing'), 300);
  };

  return (
    <ScreenLayout header={<AppHeader title="Demo Data Tools" onBack={() => router.back()} showRoleToggle={false} /> }>
      <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
        <Card style={{ backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>Manage demo content</Text>
          <Text style={{ marginTop: 6, color: colors.textSecondary }}>
            These tools only affect local demo data. No network calls are made.
          </Text>
        </Card>

        <Card style={{ backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }}>
          <Text style={{ fontWeight: '800', color: colors.text }}>Reseed Demo Data</Text>
          <Text style={{ marginTop: 6, color: colors.textSecondary }}>Generate a fresh set of mock rides and clear recents.</Text>
          <View style={{ marginTop: 12 }}>
            <Pressable onPress={() => setConfirm('reseed')} style={({ pressed }) => ([styles.primaryBtn, { backgroundColor: colors.primary, transform: [{ scale: pressed ? 0.98 : 1 }] }])}>
              <Text style={styles.primaryBtnText}>Reseed</Text>
            </Pressable>
          </View>
        </Card>

        <Card style={{ backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }}>
          <Text style={{ fontWeight: '800', color: colors.text }}>Clear All Content</Text>
          <Text style={{ marginTop: 6, color: colors.textSecondary }}>Reset everything to first-launch and return to landing.</Text>
          <View style={{ marginTop: 12 }}>
            <Pressable onPress={() => setConfirm('clear')} style={({ pressed }) => ([styles.primaryBtn, { backgroundColor: '#ef4444', transform: [{ scale: pressed ? 0.98 : 1 }] }])}>
              <Text style={styles.primaryBtnText}>Clear all</Text>
            </Pressable>
          </View>
        </Card>
      </View>

      <ConfirmationModal
        visible={confirm === 'reseed'}
        title="Reseed demo data?"
        message="This will replace the current mock rides and clear recent searches."
        confirmLabel="Reseed"
        onConfirm={onReseed}
        onClose={() => setConfirm(null)}
      />
      <ConfirmationModal
        visible={confirm === 'clear'}
        title="Clear all demo content?"
        message="This resets the app to first-run and returns to landing."
        confirmLabel="Clear"
        destructive
        onConfirm={onClear}
        onClose={() => setConfirm(null)}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  primaryBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontWeight: '800' },
});
