// components/landing/HeroHeader.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay,
  Easing 
} from 'react-native-reanimated';
import { colors, typography } from '../../theme/colors';

interface HeroHeaderProps {
  colorScheme: 'light' | 'dark';
}

export default function HeroHeader({ colorScheme }: HeroHeaderProps) {
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const titleTranslateY = useSharedValue(20);
  const taglineTranslateY = useSharedValue(20);

  const isDark = colorScheme === 'dark';

  useEffect(() => {
    // Staggered entrance animation
    logoOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    
    titleOpacity.value = withDelay(80, withTiming(1, { duration: 600 }));
    titleTranslateY.value = withDelay(80, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    
    taglineOpacity.value = withDelay(160, withTiming(1, { duration: 600 }));
    taglineTranslateY.value = withDelay(160, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <View style={[
          styles.logo,
          { backgroundColor: isDark ? colors.primary : colors.primary }
        ]}>
          <Text style={styles.logoText}>RS</Text>
        </View>
      </Animated.View>

      <Animated.Text 
        style={[
          styles.title,
          { color: isDark ? colors.textPriDark : colors.textPriLight },
          titleStyle
        ]}
      >
        RideSplit
      </Animated.Text>

      <Animated.Text 
        style={[
          styles.tagline,
          { color: isDark ? colors.textSecDark : colors.textSecLight },
          taglineStyle
        ]}
      >
        Share rides, split costs, arrive together.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 48,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 24,
  },
});