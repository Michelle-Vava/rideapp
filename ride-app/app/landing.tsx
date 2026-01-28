// app/landing.tsx
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView,
  useColorScheme,
  Dimensions,
  Pressable
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useStore } from '../store';
import { colors } from '../theme/colors';
import HeroHeader from '../components/landing/HeroHeader';
import FloatingParticles from '../components/landing/FloatingParticles';
import { toastThenGo } from '../utils/flows';

const { width } = Dimensions.get('window');

export default function Landing() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [loading, setLoading] = useState(false);
  const seedBetaData = useStore((state) => state.seedBetaData);
  const seedTripsMock = useStore((state) => state.seedTripsMock);
  
  const isDark = colorScheme === 'dark';

  const handleExploreBetaPress = async () => {
    try {
      setLoading(true);
      
  // Seed beta data and set first run to false
  await seedBetaData();
  // Immediately seed trips with mixed scenarios (driver + passenger) so badges/flows are visible
  seedTripsMock();
      
      // Small delay for better UX with success feedback
      await new Promise(resolve => setTimeout(resolve, 600));
      
  // Navigate to canonical Home route to avoid blank screen on tabs root
  router.replace('/(tabs)/home');
      
    } catch (error) {
      console.error('Failed to seed beta data:', error);
      toastThenGo(
        '❌ Failed to load data',
        'Please try again',
        '/(tabs)/home',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignInPress = () => {
    toastThenGo(
      'ℹ️ Coming Soon',
      'Account creation will be available in a future update',
      '/(tabs)/home',
      'info'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <LinearGradient
        colors={isDark ? [colors.bgDarkFrom, colors.bgDarkTo] : [colors.bgLightFrom, colors.bgLightTo]}
        style={styles.background}
      >
        {/* Floating Particles */}
        <FloatingParticles />
        
        <View style={styles.content}>
          {/* Hero Section */}
          <MotiView
            from={{ opacity: 0, translateY: 30 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'spring', damping: 15, stiffness: 150 }}
          >
            <HeroHeader colorScheme={colorScheme || 'light'} />
          </MotiView>
          
          {/* Quick Features */}
          <MotiView
            from={{ opacity: 0, translateY: 30 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'spring', damping: 15, stiffness: 150, delay: 200 }}
            style={styles.featuresRow}
          >
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="flash" size={24} color={colors.primary} />
              </View>
              <Text style={[styles.featureText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>
                Quick Rides
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: colors.success + '20' }]}>
                <Ionicons name="shield-checkmark" size={24} color={colors.success} />
              </View>
              <Text style={[styles.featureText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>
                Secure
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: colors.warning + '20' }]}>
                <Ionicons name="people" size={24} color={colors.warning} />
              </View>
              <Text style={[styles.featureText, { color: isDark ? colors.textPriDark : colors.textPriLight }]}>
                Safe Rides
              </Text>
            </View>
          </MotiView>
          
          {/* CTA Section */}
          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 15, stiffness: 150, delay: 400 }}
            style={styles.ctaSection}
          >
            <Pressable
              onPress={handleExploreBetaPress}
              disabled={loading}
              style={[
                styles.primaryCTA,
                { 
                  backgroundColor: colors.primary,
                  opacity: loading ? 0.7 : 1,
                }
              ]}
            >
              <Text style={styles.primaryCTAText}>
                {loading ? 'Loading...' : 'Explore the beta →'}
              </Text>
            </Pressable>
            
            <Pressable
              onPress={handleSignInPress}
              style={styles.secondaryCTA}
            >
              <Text style={[styles.secondaryCTAText, { color: isDark ? colors.textSecDark : colors.textSecLight }]}>
                Sign in / Create account
              </Text>
            </Pressable>
            
            <Text style={[styles.reassurance, { color: isDark ? colors.textSecDark : colors.textSecLight }]}>
              Try it first — no login required.
            </Text>
          </MotiView>
          
          {/* Footer */}
          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 600 }}
            style={styles.footer}
          >
            <Text style={[styles.footerNote, { color: isDark ? colors.textSecDark : colors.textSecLight }]}>
              Beta version • Local storage only
            </Text>
          </MotiView>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 40,
  },
  featureItem: {
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 14,
    fontWeight: '600',
  },
  ctaSection: {
    alignItems: 'center',
    gap: 16,
  },
  primaryCTA: {
    paddingHorizontal: 48,
    paddingVertical: 18,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryCTAText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  secondaryCTA: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  secondaryCTAText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  reassurance: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
    marginTop: 8,
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
  },
  footerNote: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
});