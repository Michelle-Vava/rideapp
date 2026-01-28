import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useToastStore } from '../../lib/smartToast';

type Props = { children: React.ReactNode };
type State = { hasError: boolean; error?: any; errorInfo?: any };

export class GlobalErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, info: any) {
    this.setState({ error, errorInfo: info });
  }

  handleCopy = async () => {
    try {
      const payload = JSON.stringify({ error: String(this.state.error), info: this.state.errorInfo }, null, 2);
      await Clipboard.setStringAsync(payload);
      const { showToast } = useToastStore.getState();
      showToast({ type: 'success', title: 'Copied', message: 'Error details copied to clipboard.', duration: 2000 });
    } catch {}
  };

  handleReset = () => {
    // Basic reset by navigating home which remounts many trees
    try { router.replace('/(tabs)'); } catch {}
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return <FriendlyErrorScreen onCopy={this.handleCopy} onReset={this.handleReset} error={this.state.error} />;
  }
}

function FriendlyErrorScreen({ onCopy, onReset, error }: { onCopy: () => void; onReset: () => void; error?: any }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Something went wrong</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>An unexpected error occurred. You can copy details and try again.</Text>
        {error && (
          <ScrollView style={[styles.errorBox, { borderColor: colors.border }]}>
            <Text style={{ color: colors.textSecondary, fontFamily: 'monospace' }} numberOfLines={5}>
              {String(error)}
            </Text>
          </ScrollView>
        )}
        <View style={styles.actions}>
          <Pressable onPress={onCopy} style={[styles.btn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.btnText, { color: colors.text }]}>Copy details</Text>
          </Pressable>
          <Pressable onPress={onReset} style={[styles.btnPrimary, { backgroundColor: colors.primary }]}>
            <Text style={[styles.btnTextPrimary]}>Try again</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 540, borderRadius: 16, padding: 20, borderWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 12 },
  errorBox: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 10, maxHeight: 120, marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
  btn: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  btnText: { fontWeight: '700' },
  btnPrimary: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12 },
  btnTextPrimary: { color: '#fff', fontWeight: '800' },
});

export default GlobalErrorBoundary;
