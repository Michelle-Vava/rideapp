// components/SearchBar.tsx
import React from 'react';
import { View, TextInput, ViewStyle } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/colors';

interface SearchBarProps {
  value: string;
  onChange: (text: string) => void;
  onFocus?: () => void;
  placeholder?: string;
  style?: ViewStyle;
}

export function SearchBar({
  value,
  onChange,
  onFocus,
  placeholder = "Where to?",
  style,
}: SearchBarProps) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.surfaceLight,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: colors.borderLight,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          height: 48,
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={onFocus}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecLight}
        style={[
          typography.body,
          {
            color: colors.textPriLight,
            margin: 0,
            padding: 0,
          },
        ]}
      />
    </View>
  );
}