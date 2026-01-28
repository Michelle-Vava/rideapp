import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { colors as baseColors, border, radius } from '../../lib/theme';
import { useTheme } from '../../hooks/useTheme';

export function Stepper({ value, min = 1, max = 6, onChange }: { value: number; min?: number; max?: number; onChange: (v: number) => void }) {
  const { colors, isDark } = useTheme();
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Pressable
        onPress={dec}
        accessibilityLabel="Decrease"
        style={{ width: 44, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight, ...border.light }}
      >
        <Text style={{ fontWeight: '900', fontSize: 18, color: isDark ? colors.textPriDark : colors.textPriLight }}>−</Text>
      </Pressable>
      <Text style={{ minWidth: 32, textAlign: 'center', fontWeight: '900', fontSize: 16, color: isDark ? colors.textPriDark : colors.textPriLight }}>{value}</Text>
      <Pressable
        onPress={inc}
        accessibilityLabel="Increase"
        style={{ width: 44, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight, ...border.light }}
      >
        <Text style={{ fontWeight: '900', fontSize: 18, color: isDark ? colors.textPriDark : colors.textPriLight }}>＋</Text>
      </Pressable>
    </View>
  );
}
