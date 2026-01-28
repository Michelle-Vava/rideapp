// components/landing/FeatureCard.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

interface FeatureCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  colorScheme: 'light' | 'dark';
  index?: number;
}

export default function FeatureCard({ icon, title, subtitle, colorScheme, index = 0 }: FeatureCardProps) {
  const isDark = colorScheme === 'dark';
  
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  useEffect(() => {
    // Staggered animation based on index
    const delay = 800 + (index * 120); // Start after hero animation
    
    opacity.value = withDelay(delay, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, [index]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
  
  return (
    <Animated.View style={[
      styles.container,
      {
        backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
        borderColor: isDark ? colors.borderDark : colors.borderLight,
      },
      animatedStyle,
    ]}>
      <View style={[
        styles.iconContainer,
        { backgroundColor: isDark ? colors.primary + '20' : colors.primary + '15' }
      ]}>
        <Ionicons 
          name={icon} 
          size={24} 
          color={isDark ? colors.primary : colors.primary} 
        />
      </View>
      
      <Text style={[
        styles.title,
        { color: isDark ? colors.textPriDark : colors.textPriLight }
      ]}>
        {title}
      </Text>
      
      <Text style={[
        styles.subtitle,
        { color: isDark ? colors.textSecDark : colors.textSecLight }
      ]}>
        {subtitle}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,         // Reduced from 20
    borderRadius: 12,    // Reduced from 16
    borderWidth: 1,
    alignItems: 'center',
    marginHorizontal: 4, // Reduced from 6
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: 40,           // Reduced from 48
    height: 40,          // Reduced from 48
    borderRadius: 10,    // Reduced from 12
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,    // Reduced from 16
  },
  title: {
    fontSize: 14,        // Reduced from 16
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,     // Reduced from 8
    lineHeight: 18,      // Added to prevent breaking
  },
  subtitle: {
    fontSize: 12,        // Reduced from 14
    textAlign: 'center',
    lineHeight: 16,      // Reduced from 20
  },
});