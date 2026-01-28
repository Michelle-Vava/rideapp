// components/wizard/WizardContainer.tsx
import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { bottomContentPadding } from '../../lib/ui';

interface WizardContainerProps {
  step: number;
  totalSteps: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function WizardContainer({ 
  step, 
  totalSteps, 
  title, 
  subtitle, 
  children 
}: WizardContainerProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  
  const progress = (step / totalSteps) * 100;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <LinearGradient
        colors={isDark ? [colors.bgDarkFrom, colors.bgDarkTo] : [colors.bgLightFrom, colors.bgLightTo]}
        style={styles.background}
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={[
            styles.progressTrack,
            { backgroundColor: isDark ? colors.borderDark : colors.borderLight }
          ]}>
            <View style={[
              styles.progressFill,
              { width: `${progress}%`, backgroundColor: colors.primary }
            ]} />
          </View>
          <Text style={[
            styles.progressText,
            { color: isDark ? colors.textSecDark : colors.textSecLight }
          ]}>
            Step {step} of {totalSteps}
          </Text>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[
            styles.title,
            { color: isDark ? colors.textPriDark : colors.textPriLight }
          ]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[
              styles.subtitle,
              { color: isDark ? colors.textSecDark : colors.textSecLight }
            ]}>
              {subtitle}
            </Text>
          )}
        </View>

        {/* Content */}
        <View style={[
          styles.content,
          { paddingBottom: bottomContentPadding(insets, 40) }
        ]}>
          {children}
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  progressContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    // paddingBottom handled dynamically via safe-area helpers
  },
});