import React from 'react';
import { View, Text } from 'react-native';
import { SafeListWrapper } from '../../components/ui/SafeListWrapper';
import { AppHeader } from '../../components/ui/AppHeader';
import { useTheme } from '../../hooks/useTheme';
import { useRouter } from 'expo-router';

export default function PrivacyScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: isDark ? colors.bgDarkFrom : colors.bgLightFrom }}>
  <AppHeader title="Privacy Policy" onBack={() => router.back()} showRoleToggle={false} />
      <SafeListWrapper contentContainerStyle={{ padding: 16, gap: 12 }} extraBottom={0}>
        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '800', fontSize: 20 }}>Privacy Policy</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          We respect your privacy. This policy explains what we collect, how we use and share it, and the choices you have.
        </Text>

        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Information we collect</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          • Account details you provide (name, phone, email)
          {'\n'}• Profile content you add (photo, bio, preferences)
          {'\n'}• Ride activity (routes, dates, bookings, messages)
          {'\n'}• Device and app diagnostics (app version, crash logs)
          {'\n'}• Approximate location when you allow it to show nearby rides
        </Text>

        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>How we use information</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          • Provide core features (matching, messaging, notifications)
          {'\n'}• Improve safety and trust (prevent abuse, detect fraud)
          {'\n'}• Personalize recommendations and in-app content
          {'\n'}• Communicate updates about your account or rides
        </Text>

        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>When we share information</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          We share limited data to deliver the service, for example:
          {'\n'}• With other riders/drivers when you book or host a ride
          {'\n'}• With service providers that help us operate the app (analytics, crash reporting)
          {'\n'}• If required by law or to protect safety, rights, or property
          {'\n'}We don’t sell your personal information.
        </Text>

        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Data security and retention</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          We use reasonable safeguards to protect your data. We keep information only as long as needed for the purposes above and to comply with legal obligations, then delete or anonymize it.
        </Text>

        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Your controls</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          You can:
          {'\n'}• Edit or delete your profile and safety contacts in Profile
          {'\n'}• Manage notifications in your device settings
          {'\n'}• Request a copy or deletion of your data by contacting support
        </Text>

        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Children’s privacy</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          RideSplit is not intended for children under the age where parental consent is required in your region. If you believe a child has provided personal data, contact us to remove it.
        </Text>

        <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700' }}>Changes to this policy</Text>
        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight }}>
          We may update this policy as features change. We’ll update the date below and, when changes are material, notify you in-app.
        </Text>

        <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, fontSize: 12 }}>
          Last updated: {new Date().toISOString().split('T')[0]}
        </Text>
      </SafeListWrapper>
    </View>
  );
}
