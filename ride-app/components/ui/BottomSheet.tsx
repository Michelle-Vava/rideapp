import React from 'react';
import { View, Text, Pressable, Modal, Platform, KeyboardAvoidingView, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView } from 'moti';
import { useTheme } from '../../hooks/useTheme';

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
  /** Override the default max height percentage (default 75) */
  maxHeightPercent?: number;
  /** Toggle rendering the Close button (default true) */
  showCloseButton?: boolean;
};

export function BottomSheet({ visible, onClose, title, children, maxHeightPercent = 75, showCloseButton = true }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <Pressable
        onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }}
        accessibilityRole="button"
        accessibilityLabel="Close sheet"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={insets.bottom + 24}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
      >
        <MotiView
          from={{ translateY: 40, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ type: 'timing', duration: 200 }}
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingTop: 16,
            paddingHorizontal: 16,
            paddingBottom: 16 + insets.bottom,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -6 },
            shadowOpacity: 0.2,
            shadowRadius: 12,
            elevation: 8,
            maxHeight: `${Math.min(95, Math.max(40, Math.round(maxHeightPercent)))}%`,
          }}
          accessibilityViewIsModal
        >
          {/* Drag handle for affordance */}
          <View style={{ alignItems: 'center', marginBottom: 8 }}>
            <View
              style={{ width: 44, height: 5, borderRadius: 999, backgroundColor: isDark ? '#374151' : '#e5e7eb' }}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            {!!title && (
              <Text style={{ fontSize: 18, fontWeight: '700', color: isDark ? colors.textPriDark : colors.textPriLight }}>{title}</Text>
            )}
            {showCloseButton && (
              <Pressable
                onPress={onClose}
                style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: isDark ? '#253047' : '#e5e7eb' }}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Text style={{ fontWeight: '800', color: isDark ? colors.textPriDark : colors.textPriLight }}>Close</Text>
              </Pressable>
            )}
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
            contentContainerStyle={{ paddingBottom: 16 + insets.bottom }}
          >
            {children}
          </ScrollView>
        </MotiView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
