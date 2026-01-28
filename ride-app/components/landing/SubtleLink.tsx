// components/landing/SubtleLink.tsx
import React from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';
import { colors } from '../../theme/colors';

interface SubtleLinkProps {
  title: string;
  onPress: () => void;
  colorScheme: 'light' | 'dark';
}

export default function SubtleLink({ title, onPress, colorScheme }: SubtleLinkProps) {
  const isDark = colorScheme === 'dark';
  
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { opacity: pressed ? 0.7 : 1 }
      ]}
      onPress={onPress}
      accessibilityLabel={title}
      accessibilityRole="button"
    >
      <Text style={[
        styles.text,
        { color: isDark ? colors.textSecDark : colors.textSecLight }
      ]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
});