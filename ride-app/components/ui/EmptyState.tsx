// components/ui/EmptyState.tsx
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { useTheme } from '../../hooks/useTheme';

interface EmptyStateProps {
  title: string;
  subtitle: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onClear?: () => void;
  onCreate?: () => void;
  clearLabel?: string;
  createLabel?: string;
  hint?: string;
}

export function EmptyState({ 
  title, 
  subtitle, 
  icon = 'car-outline',
  onClear, 
  onCreate,
  clearLabel = 'Clear filters',
  createLabel = 'Create a ride',
  hint
}: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'timing', duration: 400 }}
      style={styles.container}
    >
      <View style={[styles.content, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <MotiView
          from={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 200 }}
        >
          <Ionicons 
            name={icon} 
            size={48} 
            color={colors.border}
            style={styles.icon}
          />
        </MotiView>
        
        <Text style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {subtitle}
        </Text>
        {hint ? (
          <MotiView
            from={{ opacity: 0, translateY: 4 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', delay: 200 }}
          >
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              {hint}
            </Text>
          </MotiView>
        ) : null}
        
        <View style={styles.buttonRow}>
          {onClear && (
            <Pressable 
              onPress={onClear}
              style={[styles.button, styles.outlineButton, { borderColor: colors.border }]}
            >
              <Text style={[styles.buttonText, { color: colors.text }]}>
                {clearLabel}
              </Text>
            </Pressable>
          )}
          
          {onCreate && (
            <Pressable 
              onPress={onCreate}
              style={[styles.button, styles.primaryButton, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.buttonText, styles.primaryButtonText]}>
                {createLabel}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 32,
  },
  content: {
    padding: 32,
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  primaryButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
});