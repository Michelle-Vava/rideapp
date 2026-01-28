import React from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useStore } from '../../store';
import { useTheme as useThemeColors } from '../../hooks/useTheme';
import { MotiView } from 'moti';

export const OfflineBanner: React.FC = () => {
  const isOnline = useStore(s => s.isOnline);
  const pending = useStore(s => s.pendingActions);
  const goOnlineAndSync = useStore(s => s.goOnlineAndSync);
  const goOffline = useStore(s => s.goOffline);
  const { colors, theme } = useThemeColors();
  const [syncing, setSyncing] = React.useState(false);

  if (isOnline) return null;

  const handleSync = async () => {
    setSyncing(true);
    await goOnlineAndSync();
    setSyncing(false);
  };

  return (
    <MotiView
      from={{ translateY: -50, opacity: 0 }}
      animate={{ translateY: 0, opacity: 1 }}
      exit={{ translateY: -50, opacity: 0 }}
      transition={{ type: 'spring', damping: 18, stiffness: 180 }}
      style={[styles.container, { backgroundColor: theme === 'dark' ? '#b45309' : '#f59e0b', borderBottomColor: colors.border }]}
    >
      <Text style={styles.text}>Offline mode ({pending?.length || 0} change{(pending?.length||0)===1?'':'s'} queued)</Text>
      <Pressable onPress={handleSync} style={styles.button} accessibilityLabel="Reconnect and sync">
        {syncing ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.buttonText}>Sync</Text>}
      </Pressable>
    </MotiView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { color: '#fff', fontWeight: '600', fontSize: 13 },
  button: { paddingHorizontal: 14, paddingVertical: 6, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 16 },
  buttonText: { color: '#fff', fontSize: 13, fontWeight: '700' },
});
