// components/OutlineButton.tsx
import React from 'react';
import { Pressable, Text, ViewStyle } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/colors';

interface OutlineButtonProps {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
}

export function OutlineButton({ label, onPress, style }: OutlineButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          borderWidth: 1,
          borderColor: colors.borderLight,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.md,
          alignItems: 'center',
          backgroundColor: colors.surfaceLight,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
        style,
      ]}
    >
      <Text
        style={[
          typography.body,
          {
            color: colors.textPriLight,
            fontWeight: '600',
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}