import React from 'react';
import { View, Text } from 'react-native';
import { SafeListWrapper } from '../../components/ui/SafeListWrapper';
import { AppHeader } from '../../components/ui/AppHeader';
import { useTheme } from '../../hooks/useTheme';
import { useRouter } from 'expo-router';

export default function TermsScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: isDark ? colors.bgDarkFrom : colors.bgLightFrom }}>
  <AppHeader title="Terms of Service" onBack={() => router.back()} showRoleToggle={false} />
      <SafeListWrapper contentContainerStyle={{ padding: 16, gap: 12 }} extraBottom={0}>
        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '800', fontSize: 20 }}>Terms of Service</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          Welcome to RideSplit Beta. By using the app, you agree to these terms.
        </Text>
        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Acceptable use</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          • Be respectful, follow laws, and use accurate information.
          {'\n'}• Don’t abuse, reverse engineer, or disrupt the service.
        </Text>
        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Safety and responsibility</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          Ride arrangements happen between users. Always review profiles and use Safety Contacts. RideSplit is provided “as-is” without warranties.
        </Text>
        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Content and data</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          You grant us a license to use content you submit to operate and improve the service, consistent with our Privacy Policy.
        </Text>
        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Changes</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          Terms may change during beta. We’ll notify you of material updates. Continued use means you accept the updates.
        </Text>
      </SafeListWrapper>
    </View>
  );
}
