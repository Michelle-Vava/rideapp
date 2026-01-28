// components/ui/CreateFab.tsx
import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { fabBottomOffset } from '../../lib/ui';
import { useStore } from '../../store';
import { MotiView } from 'moti';

type Props = { onPress: () => void };

export function CreateFab({ onPress }: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const bottom = fabBottomOffset(insets, 20);
  const role = useStore(s => s.role);

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', right: 20, bottom, zIndex: 50 }}>
      <MotiView from={{ scale: 1 }} animate={{ scale: 1 }} transition={{ type: 'timing' }}>
      <Pressable
        onPress={onPress}
        // Larger touch target to meet HIG
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityRole="button"
        accessibilityLabel={role === 'driver' ? 'Offer a ride' : 'Find rides'}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 18,
          height: 56,
          minWidth: 56,
          borderRadius: 28,
          backgroundColor: role === 'driver' ? 'rgba(251, 191, 36, 0.15)' : colors.primary,
          borderWidth: role === 'driver' ? 1 : 0,
          borderColor: role === 'driver' ? '#FBBF24' : 'transparent',
          shadowColor: role === 'driver' ? '#000' : colors.primary,
          shadowOpacity: role === 'driver' ? 0.08 : 0.25,
          shadowRadius: role === 'driver' ? 6 : 10,
          shadowOffset: { width: 0, height: 4 },
          elevation: role === 'driver' ? 4 : 8,
        }}
      >
        <Ionicons name={role === 'driver' ? 'car' : 'search'} size={22} color={role === 'driver' ? '#92400E' : '#fff'} />
        <Text style={{ color: role === 'driver' ? '#92400E' : '#fff', fontWeight: '800', marginLeft: 10 }}>
          {role === 'driver' ? 'Create Ride' : 'Find Ride'}
        </Text>
      </Pressable>
      </MotiView>
    </View>
  );
}
