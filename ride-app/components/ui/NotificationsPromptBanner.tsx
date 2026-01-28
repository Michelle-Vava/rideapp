import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import { useTheme } from '../../hooks/useTheme';
import { useStore } from '../../store';

type Props = { style?: any };

export function NotificationsPromptBanner({ style }: Props) {
  const { colors } = useTheme();
  const dismissed = useStore(s => s.dismissedNotificationsPrompt);
  const dismiss = useStore(s => s.dismissNotificationsPrompt);

  const [shouldShow, setShouldShow] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        const settings = await Notifications.getPermissionsAsync();
        const denied = settings.status !== 'granted';
        setShouldShow(denied && !dismissed);
      } catch {
        // If we can't read settings, don't spam a banner
        setShouldShow(false);
      }
    })();
  }, [dismissed]);

  if (!shouldShow) return null;

  const openSettings = async () => {
    try {
      // Try open app notification settings; fallback to general
      if (Platform.OS === 'ios') {
        await Linking.openSettings();
      } else {
        await Linking.openSettings();
      }
    } catch {}
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '40' }, style]}
      accessibilityRole="alert"
      accessibilityLabel="Notifications are disabled"
    >
      <Ionicons name="notifications-off" size={18} color={colors.primary} style={{ marginRight: 8 }} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: colors.primary }]}>Enable notifications</Text>
        <Text style={styles.message}>Turn on notifications to get reminders and updates about your rides.</Text>
      </View>
      <Pressable onPress={openSettings} style={[styles.action, { borderColor: colors.primary + '60' }]} accessibilityRole="button">
        <Text style={[styles.actionText, { color: colors.primary }]}>Open Settings</Text>
      </Pressable>
      <Pressable onPress={dismiss} style={{ marginLeft: 8, padding: 6 }} accessibilityRole="button" accessibilityLabel="Dismiss">
        <Ionicons name="close" size={16} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
    marginTop: 8,
  },
  title: { fontWeight: '800', marginBottom: 2 },
  message: { fontSize: 12, color: '#6b7280' },
  action: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  actionText: { fontWeight: '800' },
});

export default NotificationsPromptBanner;
