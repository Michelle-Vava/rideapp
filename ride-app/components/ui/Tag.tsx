import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

export function Tag({
  label,
  color,
  icon,
  tone = 'soft',
  size = 'md',
}: {
  label: string;
  color: string; // base color (e.g., theme.primary)
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: 'soft' | 'outline' | 'solid';
  size?: 'sm' | 'md';
}) {
  const { colors } = useTheme();
  const padV = size === 'sm' ? 3 : 6;
  const padH = size === 'sm' ? 8 : 10;
  const fontSize = size === 'sm' ? 11 : 12;

  const styleByTone = (() => {
    if (tone === 'solid') return { bg: color, border: color, text: '#fff', icon: '#fff' };
    if (tone === 'outline') return { bg: 'transparent', border: color, text: color, icon: color };
    return { bg: color + '20', border: color + '40', text: color, icon: color };
  })();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: padH,
        paddingVertical: padV,
        borderRadius: 999,
        backgroundColor: styleByTone.bg as any,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: styleByTone.border as any,
      }}
    >
      {icon && <Ionicons name={icon} size={size === 'sm' ? 12 : 14} color={styleByTone.icon as any} />}
      <Text style={{ marginLeft: icon ? 6 : 0, fontWeight: '800', fontSize, color: styleByTone.text as any }}>{label}</Text>
    </View>
  );
}
