// components/ui/SkeletonLine.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { useTheme } from '../../hooks/useTheme';

type PercentString = `${number}%`;
type Props = { width?: number | PercentString; height?: number; radius?: number };

export function SkeletonLine({ width = '60%', height = 14, radius = 7 }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ paddingVertical: 2 }}>
      <MotiView
        from={{ opacity: 0.3 }}
        animate={{ opacity: 0.75 }}
        transition={{ type: 'timing', duration: 900, loop: true }}
        style={{
          width,
          height,
          borderRadius: radius,
          backgroundColor: colors.border,
        }}
      />
    </View>
  );
}
