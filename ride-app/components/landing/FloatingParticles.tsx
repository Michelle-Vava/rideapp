// components/landing/FloatingParticles.tsx
import React, { useEffect } from 'react';
import { View, StyleSheet, useColorScheme } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../../theme/colors';

interface Particle {
  id: number;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay: number;
}

export default function FloatingParticles() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Generate random particles
  const particles: Particle[] = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 2, // 2-6px
    initialX: Math.random() * 100, // 0-100% of screen width
    initialY: Math.random() * 100, // 0-100% of screen height
    duration: Math.random() * 3000 + 4000, // 4-7 seconds
    delay: Math.random() * 2000, // 0-2 seconds delay
  }));

  const ParticleComponent = ({ particle }: { particle: Particle }) => {
    const translateY = useSharedValue(0);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.5);

    useEffect(() => {
      // Fade in and scale up
      opacity.value = withDelay(
        particle.delay,
        withTiming(0.6, { duration: 1000, easing: Easing.out(Easing.cubic) })
      );
      scale.value = withDelay(
        particle.delay,
        withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })
      );

      // Float up and down
      translateY.value = withDelay(
        particle.delay,
        withRepeat(
          withTiming(-20, {
            duration: particle.duration,
            easing: Easing.inOut(Easing.sin),
          }),
          -1,
          true
        )
      );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
      transform: [
        { translateY: translateY.value },
        { scale: scale.value },
      ],
    }));

    return (
      <Animated.View
        style={[
          styles.particle,
          {
            width: particle.size,
            height: particle.size,
            left: `${particle.initialX}%`,
            top: `${particle.initialY}%`,
            backgroundColor: isDark 
              ? `${colors.primary}40` 
              : `${colors.primary}20`,
          },
          animatedStyle,
        ]}
      />
    );
  };

  return (
    <View style={styles.container} pointerEvents="none">
      {particles.map((particle) => (
        <ParticleComponent key={particle.id} particle={particle} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  particle: {
    position: 'absolute',
    borderRadius: 999,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
});