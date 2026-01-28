import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export type ConfirmationModalProps = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  destructive?: boolean;
};

export function ConfirmationModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
  destructive = false,
}: ConfirmationModalProps) {
  const { colors, isDark } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight, borderColor: isDark ? colors.borderDark : colors.borderLight }]}>
          <Text style={[styles.title, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>{title}</Text>
          {!!message && (
            <Text style={[styles.message, { color: isDark ? colors.textSecDark : colors.textSecLight }]}>{message}</Text>
          )}
          <View style={styles.row}>
            <Pressable onPress={onClose} accessibilityRole="button" style={[styles.btn, { borderColor: colors.border }]}>
              <Text style={[styles.btnText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              onPress={() => { onClose(); onConfirm(); }}
              accessibilityRole="button"
              style={[styles.btn, { backgroundColor: destructive ? '#ef4444' : colors.primary, borderColor: destructive ? '#dc2626' : colors.primary }]}
            >
              <Text style={[styles.btnText, { color: '#fff' }]}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  card: { borderRadius: 16, padding: 16, borderWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 16, fontWeight: '800' },
  message: { marginTop: 8, fontSize: 14 },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
  btnText: { fontWeight: '800' },
});

export default ConfirmationModal;
