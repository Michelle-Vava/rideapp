// components/SectionHeader.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { colors, spacing, typography } from '../theme/colors';
import { Button } from './ui';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <View style={{ 
      flexDirection: 'row', 
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    }}>
      <Text style={[typography.h2, { color: colors.textPriLight }]}>
        {title}
      </Text>
      
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="ghost" size="sm" textColor={colors.primary} />
      ) : null}
    </View>
  );
}