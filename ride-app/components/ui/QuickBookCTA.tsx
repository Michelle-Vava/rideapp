// components/ui/QuickBookCTA.tsx
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeProvider';
import { Ride } from '../../types/models';
import { validateRideRequest, showValidationAlert } from '../../lib/validationToasts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fabBottomOffset } from '../../lib/ui';

interface QuickBookCTAProps {
  ride: Ride;
  currentUserId: string;
  onBook: (rideId: string) => void;
  className?: string;
}

export function QuickBookCTA({ ride, currentUserId, onBook, className }: QuickBookCTAProps) {
  const { colors } = useTheme();

  const canBook = ride.seatsLeft > 0 && 
                  ride.status === 'open' && 
                  ride.driver.id !== currentUserId;

  const handleQuickBook = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const validation = validateRideRequest(ride, currentUserId);
    if (!validation.isValid) {
      showValidationAlert(validation);
      return;
    }

    onBook(ride.id);
  };

  if (!canBook) {
    return null;
  }

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', damping: 15, stiffness: 150, delay: 300 }}
      className={className}
    >
      <Pressable
        onPress={handleQuickBook}
        style={{
          backgroundColor: colors.primary,
          borderRadius: 16,
          paddingHorizontal: 20,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        }}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel="Quick book this ride"
        accessibilityHint="Double tap to instantly book this ride"
      >
        <Ionicons name="flash" size={20} color="white" />
        <Text style={{
          color: 'white',
          fontSize: 16,
          fontWeight: '600',
          marginLeft: 8,
        }}>
          Quick Book
        </Text>
        <View style={{
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: 8,
          paddingHorizontal: 8,
          paddingVertical: 2,
          marginLeft: 8,
        }}>
          <Text style={{
            color: 'white',
            fontSize: 12,
            fontWeight: '500',
          }}>
            ${ride.price}
          </Text>
        </View>
      </Pressable>
    </MotiView>
  );
}

interface FloatingBookCTAProps {
  ride: Ride;
  currentUserId: string;
  onBook: (rideId: string) => void;
  visible: boolean;
}

export function FloatingBookCTA({ ride, currentUserId, onBook, visible }: FloatingBookCTAProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  if (!visible) return null;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 100 }}
      animate={{ opacity: 1, translateY: 0 }}
      exit={{ opacity: 0, translateY: 100 }}
      transition={{ type: 'spring', damping: 20, stiffness: 150 }}
      style={{
        position: 'absolute',
        bottom: fabBottomOffset(insets, 8),
        left: 20,
        right: 20,
        zIndex: 1000,
      }}
    >
      <QuickBookCTA 
        ride={ride}
        currentUserId={currentUserId}
        onBook={onBook}
      />
    </MotiView>
  );
}