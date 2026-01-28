// components/ui/SkeletonCard.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { useTheme } from '../../hooks/useTheme';

export function SkeletonCard() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { 
      backgroundColor: colors.surface, 
      borderColor: colors.border 
    }]}>
      <MotiView
        from={{ opacity: 0.3 }}
        animate={{ opacity: 0.7 }}
        transition={{
          type: 'timing',
          duration: 1000,
          loop: true,
        }}
        style={[styles.titleSkeleton, { backgroundColor: colors.border }]}
      />
      
      <MotiView
        from={{ opacity: 0.3 }}
        animate={{ opacity: 0.7 }}
        transition={{
          type: 'timing',
          duration: 1000,
          delay: 100,
          loop: true,
        }}
        style={[styles.subtitleSkeleton, { backgroundColor: colors.border }]}
      />
      
      <MotiView
        from={{ opacity: 0.3 }}
        animate={{ opacity: 0.7 }}
        transition={{
          type: 'timing',
          duration: 1000,
          delay: 200,
          loop: true,
        }}
        style={[styles.priceSkeleton, { backgroundColor: colors.border }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  titleSkeleton: {
    height: 16,
    width: '60%',
    borderRadius: 8,
    marginBottom: 12,
  },
  subtitleSkeleton: {
    height: 12,
    width: '75%',
    borderRadius: 6,
    marginBottom: 8,
  },
  priceSkeleton: {
    height: 12,
    width: '40%',
    borderRadius: 6,
  },
});