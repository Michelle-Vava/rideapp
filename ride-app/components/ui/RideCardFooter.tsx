import React from 'react';
import { View, Pressable, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export function RideCardFooter({
  left,
  label = 'View details',
  onPress,
  variant = 'pill',
  style,
}: {
  left?: React.ReactNode;
  label?: string;
  onPress?: () => void;
  variant?: 'pill' | 'full-width';
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  const isPill = variant === 'pill';

  return (
    <View style={[styles.row, style]}> 
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {left}
      </View>
      {isPill ? (
        <Pressable
          onPress={onPress}
          style={({ pressed }) => ({
            paddingVertical: 6,
            paddingHorizontal: 10,
            borderRadius: 999,
            backgroundColor: pressed ? colors.primary + '20' : colors.primary + '12',
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.primary + '30',
          })}
          accessibilityRole="button"
          accessibilityLabel={label}
        >
          <Text style={{ color: colors.primary, fontWeight: '800' }}>{label} →</Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={onPress}
          style={{
            marginTop: 8,
            alignSelf: 'stretch',
            backgroundColor: colors.primary,
            borderRadius: 12,
            paddingVertical: 12,
            paddingHorizontal: 14,
            alignItems: 'center',
          }}
          accessibilityRole="button"
          accessibilityLabel={label}
        >
          <Text style={{ color: '#fff', fontWeight: '800' }}>{label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
});
