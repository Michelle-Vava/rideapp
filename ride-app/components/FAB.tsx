// components/FAB.tsx
import React from 'react';
import { Pressable, Text, ViewStyle } from 'react-native';
import { colors, shadows, radius } from '../theme/colors';

interface FABProps {
  onPress: () => void;
  style?: ViewStyle;
  icon?: string;
}

export function FAB({ onPress, style, icon = '➕' }: FABProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          position: 'absolute',
          alignSelf: 'center',
          width: 60,
          height: 60,
          borderRadius: 30,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: pressed ? 0.97 : 1 }],
          ...shadows.light,
        },
        style,
      ]}
    >
      <Text style={{ fontSize: 22, color: 'white', fontWeight: '700' }}>
        {icon}
      </Text>
    </Pressable>
  );
}