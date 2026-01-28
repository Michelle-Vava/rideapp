import React from 'react';
import { View, Text, StyleSheet, Pressable, Image, Linking } from 'react-native';
import Constants from 'expo-constants';
import { AppHeader } from '../components/ui/AppHeader';
import { SafeListWrapper } from '../components/ui/SafeListWrapper';
import { useTheme } from '../hooks/useTheme';
import { useRouter } from 'expo-router';

export default function AboutScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  // Derive framework/build labels with sane fallbacks
  const sdkVersion = (Constants.expoConfig as any)?.sdkVersion as string | undefined;
  const frameworkLabel = sdkVersion ? `Expo SDK ${sdkVersion}` : 'Expo';
  const channel = String((Constants.expoConfig as any)?.extra?.channel ?? '').toLowerCase();
  const buildType = channel === 'production' ? 'Production' : channel === 'beta' ? 'Beta' : channel ? 'Preview' : 'Beta';
  const version = (Constants.expoConfig as any)?.version ?? '0.0.0';

  const openMailTo = (to: string, subject?: string) => {
    const uri = `mailto:${to}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
    Linking.openURL(uri).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? colors.bgDarkFrom : colors.bgLightFrom }}>
  <AppHeader title="About" onBack={() => router.back()} showRoleToggle={false} />
      <SafeListWrapper contentContainerStyle={{ padding: 16 }} extraBottom={0}>
        {/* Branded header */}
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <Image source={require('../assets/icon.png')} style={{ width: 64, height: 64, borderRadius: 14 }} />
          <Text style={{ marginTop: 10, fontSize: 20, fontWeight: '800', color: isDark ? colors.textPriDark : colors.textPriLight }}>
            {Constants.expoConfig?.name ?? 'RideSplit'}
          </Text>
          <Text style={{ marginTop: 4, fontSize: 12, fontWeight: '600', color: isDark ? colors.textSecDark : colors.textSecLight }}>
            v{String(version)} • {buildType} Build
          </Text>
        </View>

        {/* App info */}
        <View style={[styles.card, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }]}>
          <Row label="App" value={Constants.expoConfig?.name ?? 'RideSplit'} />
          <Row label="Version" value={String(version)} />
          <Row label="Framework" value={frameworkLabel} />
          <Row label="Build Type" value={buildType} />
          {!!Constants.nativeBuildVersion && (
            <Row label="Build" value={String(Constants.nativeBuildVersion)} />
          )}
        </View>

        <View style={{ height: 8 }} />

        {/* About the app */}
        <View style={[styles.card, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }]}>
          <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '800', marginBottom: 8 }}>What is RideSplit?</Text>
          <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, lineHeight: 20 }}>
            RideSplit helps students and commuters share rides safely and affordably. Post a ride as a driver or request a seat as a passenger. Track requests, message riders, and view summaries after each trip.
          </Text>
          <Text style={{ color: isDark ? colors.textPriDark : colors.textPriLight, fontWeight: '700', marginTop: 10 }}>Key features</Text>
          <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, lineHeight: 20 }}>
            • Role-aware home for Drivers and Passengers
            {'\n'}• Filters, maps, and smart recommendations
            {'\n'}• Post-Trip summaries and ratings
            {'\n'}• Safety contacts and quick SOS message
          </Text>
        </View>

        {/* Actions */}
        <View style={[styles.card, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }]}>
          <Pressable style={styles.navRow} onPress={() => router.push('/about/privacy')} accessibilityRole="button">
            <Text style={[styles.navLabel, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>Privacy Policy</Text>
            <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, fontWeight: '700' }}>View →</Text>
          </Pressable>
          <Pressable style={styles.navRow} onPress={() => router.push('/about/terms')} accessibilityRole="button">
            <Text style={[styles.navLabel, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>Terms of Service</Text>
            <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, fontWeight: '700' }}>View →</Text>
          </Pressable>
          <Pressable style={styles.navRow} onPress={() => openMailTo('support@example.com', 'RideSplit Support')} accessibilityRole="button">
            <Text style={[styles.navLabel, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>Support</Text>
            <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, fontWeight: '700' }}>Email Us →</Text>
          </Pressable>
          <Pressable style={styles.navRow} onPress={() => openMailTo('feedback@example.com', 'RideSplit Feedback')} accessibilityRole="button">
            <Text style={[styles.navLabel, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>Send Feedback</Text>
            <Text style={{ color: isDark ? colors.textSecDark : colors.textSecLight, fontWeight: '700' }}>Submit →</Text>
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: 8, paddingTop: 14 }}>
          <Text style={{ textAlign: 'center', fontSize: 12, color: isDark ? colors.textSecDark : colors.textSecLight }}>
            Built with ❤️ by the RideSplit team. Powered by Expo.
          </Text>
        </View>
  </SafeListWrapper>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={styles.row}> 
      <Text style={[styles.rowLabel, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: isDark ? colors.textSecDark : colors.textSecLight }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  rowLabel: { fontWeight: '700' },
  rowValue: { fontWeight: '500' },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  navLabel: { fontWeight: '700', fontSize: 16 },
});
