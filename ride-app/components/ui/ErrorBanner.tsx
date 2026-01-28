import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

export function ErrorBanner({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.danger + '10', borderColor: colors.danger + '40' }]}>
      <Ionicons name="warning" size={18} color={colors.danger} style={{ marginRight: 8 }} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: colors.danger }]}>{title}</Text>
        {message ? <Text style={[styles.message]}>{message}</Text> : null}
      </View>
      {onRetry && (
        <Pressable onPress={onRetry} style={[styles.retry, { borderColor: colors.danger + '60' }]}> 
          <Text style={[styles.retryText, { color: colors.danger }]}>Retry</Text>
        </Pressable>
      )}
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
  },
  title: { fontWeight: '700', marginBottom: 2 },
  message: { fontSize: 12, color: '#6b7280' },
  retry: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  retryText: { fontWeight: '700' },
});

export default ErrorBanner;
