// components/MicroSplash.tsx
import React, { useEffect } from 'react';
import { View, StyleSheet, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSequence,
  Easing 
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

interface MicroSplashProps {
  onComplete: () => void;
}

export default function MicroSplash({ onComplete }: MicroSplashProps) {
  const colorScheme = useColorScheme();
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);

  const isDark = colorScheme === 'dark';

  useEffect(() => {
    // Fade in logo
    logoOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });

    // Hold for a moment, then fade out and complete
    const timer = setTimeout(() => {
      logoOpacity.value = withSequence(
        withTiming(1, { duration: 100 }),
        withTiming(0, { duration: 300, easing: Easing.in(Easing.cubic) })
      );
      
      setTimeout(onComplete, 400);
    }, 400);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <LinearGradient
        colors={isDark ? [colors.bgDarkFrom, colors.bgDarkTo] : [colors.bgLightFrom, colors.bgLightTo]}
        style={styles.background}
      >
        <Animated.View style={[styles.logoContainer, logoStyle]}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Animated.Text style={styles.logoText}>RS</Animated.Text>
          </View>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  logoText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});