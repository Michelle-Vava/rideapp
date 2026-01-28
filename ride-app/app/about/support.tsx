import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { AppHeader } from '../../components/ui/AppHeader';
import { SafeListWrapper } from '../../components/ui/SafeListWrapper';
import { useTheme } from '../../hooks/useTheme';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useToastStore } from '../../lib/smartToast';

export default function SupportScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { showToast } = useToastStore.getState();

  const copyEmail = async () => {
    await Clipboard.setStringAsync('support@example.com');
    showToast({ type: 'success', title: 'Copied', message: 'Support email copied.', duration: 3000 });
  };

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? colors.bgDarkFrom : colors.bgLightFrom }}>
      <AppHeader title="Support" onBack={() => router.back()} />
      <SafeListWrapper contentContainerStyle={{ padding: 16 }} extraBottom={0}>
        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700', fontSize: 18, marginBottom: 12 }}>Get help</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, lineHeight: 20, marginBottom: 16 }}>
          Have a question or found a bug? Reach out and we’ll get back to you.
        </Text>
        <View style={{ gap: 12 }}>
          <Pressable onPress={copyEmail} style={{ padding: 12, borderRadius: 10, backgroundColor: isDark ? '#111827' : '#F3F4F6' }}>
            <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Email</Text>
            <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>support@example.com (tap to copy)</Text>
          </Pressable>
        </View>
      </SafeListWrapper>
    </View>
  );
}
