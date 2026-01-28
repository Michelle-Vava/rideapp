// app/[id].tsx
import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Pressable, 
  Share,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';

import { useStore } from '../store';
import { Ride } from '../types/models';
import { useTheme } from '../theme/ThemeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/ui/Card';
import { ConfirmationModal } from '../components/ui/ConfirmationModal';
import { useToastStore } from '../lib/smartToast';

type ActionType = 'join' | 'cancel' | 'edit' | 'cancel-ride';

const RideDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { rides, myRequests, requestSeat, cancelRequest, updateRide, toggleSaveRide, profile } = useStore();
  const [isLoading, setIsLoading] = useState(false);
  const [confirm, setConfirm] = useState<null | 'cancel' | 'cancel-ride'>(null);
  const { showToast } = useToastStore.getState();

  const ride = rides.find(r => r.id === id);
  const myRequest = id ? myRequests[id] : undefined;
  const isMyRide = ride?.driver.id === profile.id;

  if (!ride) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Text className="text-lg text-gray-600 dark:text-gray-400">Ride not found</Text>
        <Pressable 
          onPress={() => router.back()}
          className="mt-4 px-4 py-2 bg-blue-500 rounded-lg"
        >
          <Text className="text-white font-medium">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleAction = useCallback(async (action: ActionType) => {
    if (isLoading) return;
    
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);

    try {
      switch (action) {
        case 'join':
          if (ride.seatsLeft > 0) {
            requestSeat(ride.id);
            showToast({ type: 'success', title: 'Seat requested', message: 'We\'ll notify you when the driver responds.', duration: 2500 });
          }
          break;
        
        case 'cancel':
          setConfirm('cancel');
          break;

        case 'edit':
          router.push(`/edit/${ride.id}`);
          break;

        case 'cancel-ride':
          setConfirm('cancel-ride');
          break;
      }
    } finally {
      setIsLoading(false);
    }
  }, [ride, isLoading, requestSeat, cancelRequest, updateRide]);

  const handleShare = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    try {
      await Share.share({
        message: `Join my ride from ${ride.origin} to ${ride.destination} on ${formatDate(ride.dateISO)}! $${ride.price} per seat via RideSplit`,
        title: 'Share Ride',
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  }, [ride]);

  const formatDate = (dateISO: string) => {
    const date = new Date(dateISO);
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === now.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return `Today, ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    if (isTomorrow) return `Tomorrow, ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric', 
      minute: '2-digit' 
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'requested': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'matched': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'enroute': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'completed': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getActionButton = () => {
    if (isMyRide) {
      return (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable
            onPress={() => handleAction('edit')}
            style={{ flex: 1, backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}
            disabled={isLoading}
          >
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Edit Ride</Text>
          </Pressable>
          {ride.status === 'open' && (
            <Pressable
              onPress={() => handleAction('cancel-ride')}
              style={{ flex: 1, backgroundColor: colors.error, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}
              disabled={isLoading}
            >
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Cancel</Text>
            </Pressable>
          )}
        </View>
      );
    }

    if (myRequest === 'requested') {
      return (
        <Pressable
          onPress={() => handleAction('cancel')}
          style={{ backgroundColor: colors.error, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}
          disabled={isLoading}
        >
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Cancel Request</Text>
        </Pressable>
      );
    }

    if (ride.seatsLeft === 0) {
      return (
        <View style={{ backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ color: colors.textSecondary, fontWeight: '800', fontSize: 16 }}>Fully Booked</Text>
        </View>
      );
    }

    if (ride.status !== 'open') {
      return (
        <View style={{ backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ color: colors.textSecondary, fontWeight: '800', fontSize: 16 }}>Not Available</Text>
        </View>
      );
    }

    return (
      <Pressable
        onPress={() => handleAction('join')}
        style={{ backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}
        disabled={isLoading}
      >
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Request Seat - ${ride.price}</Text>
      </Pressable>
    );
  };

  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      
      {/* Header */}
      <LinearGradient
        colors={theme === 'dark' 
          ? [colors.background, `${colors.background}00`]
          : [colors.background, `${colors.background}00`]}
        className="absolute top-0 left-0 right-0 z-10 pt-12 pb-4"
      >
        <View className="flex-row items-center justify-between px-4">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 bg-white/20 dark:bg-black/20 rounded-full items-center justify-center"
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            Ride Details
          </Text>
          
          <View className="flex-row space-x-2">
            <Pressable
              onPress={() => toggleSaveRide(ride.id)}
              className="w-10 h-10 bg-white/20 dark:bg-black/20 rounded-full items-center justify-center"
            >
              <Ionicons 
                name={ride.saved ? "heart" : "heart-outline"} 
                size={20} 
                color={ride.saved ? "#ef4444" : colors.text} 
              />
            </Pressable>
            
            <Pressable
              onPress={handleShare}
              className="w-10 h-10 bg-white/20 dark:bg-black/20 rounded-full items-center justify-center"
            >
              <Ionicons name="share-outline" size={20} color={colors.text} />
            </Pressable>
          </View>
        </View>
      </LinearGradient>

      <ScrollView 
        className="flex-1 bg-gray-50 dark:bg-gray-900"
        showsVerticalScrollIndicator={false}
      >
        <View className="pt-24 px-4 pb-6 space-y-6">
          
          {/* Route Card */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 400 }}
          >
            <Card className="p-6">
              <View className="flex-row items-center justify-between mb-4">
                <View className={`px-3 py-1 rounded-full ${getStatusColor(ride.status)}`}>
                  <Text className="text-sm font-medium capitalize">{ride.status}</Text>
                </View>
                <Text style={{ fontSize: 22, fontWeight: '800', color: colors.success }}>${ride.price}</Text>
              </View>
              
              <View className="space-y-4">
                <View className="flex-row items-center space-x-4">
                  <View className="w-3 h-3 bg-blue-500 rounded-full" />
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                      {ride.origin}
                    </Text>
                    <Text className="text-sm text-gray-600 dark:text-gray-400">From</Text>
                  </View>
                </View>
                
                <View className="ml-1.5 w-0.5 h-8 bg-gray-300 dark:bg-gray-600" />
                
                <View className="flex-row items-center space-x-4">
                  <View className="w-3 h-3 bg-red-500 rounded-full" />
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                      {ride.destination}
                    </Text>
                    <Text className="text-sm text-gray-600 dark:text-gray-400">To</Text>
                  </View>
                </View>
              </View>
            </Card>
          </MotiView>

          {/* Date & Time Card */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 400, delay: 100 }}
          >
            <Card className="p-6">
              <View className="flex-row items-center space-x-3 mb-4">
                <Ionicons name="time-outline" size={24} color={colors.text} />
                <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                  Departure Time
                </Text>
              </View>
              <Text className="text-xl font-medium text-gray-900 dark:text-white ml-9">
                {formatDate(ride.dateISO)}
              </Text>
              {ride.distanceKm && (
                <Text className="text-sm text-gray-600 dark:text-gray-400 ml-9 mt-1">
                  {ride.distanceKm}km journey
                </Text>
              )}
            </Card>
          </MotiView>

          {/* Driver Info Card */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 400, delay: 200 }}
          >
            <Card className="p-6">
              <View className="flex-row items-center space-x-3 mb-4">
                <Ionicons name="person-outline" size={24} color={colors.text} />
                <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                  Driver
                </Text>
              </View>
              
              <View className="flex-row items-center space-x-4 ml-9">
                <View className="w-12 h-12 bg-blue-500 rounded-full items-center justify-center">
                  <Text className="text-white font-semibold text-lg">
                    {ride.driver.name.charAt(0)}
                  </Text>
                </View>
                
                <View className="flex-1">
                  <View className="flex-row items-center space-x-2">
                    <Text className="text-lg font-medium text-gray-900 dark:text-white">
                      {ride.driver.name}
                    </Text>
                    {ride.driver.verified && (
                      <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                    )}
                  </View>
                  <View className="flex-row items-center space-x-1">
                    <Ionicons name="star" size={14} color="#fbbf24" />
                    <Text className="text-sm text-gray-600 dark:text-gray-400">
                      {ride.driver.rating} rating
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          </MotiView>

          {/* Action Button */}
          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'timing', duration: 400, delay: 400 }}
            className="pt-4"
          >
            {getActionButton()}
          </MotiView>
        </View>
      </ScrollView>

      {/* Inline Action Bar Card: Set Reminder / Message Driver */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: insets.bottom + 8,
          borderRadius: 16,
          backgroundColor: colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: 12,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <Pressable
          onPress={async () => {
            try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
            // Demo: set a reminder toast; hook to real scheduling if available
            showToast({ type: 'success', title: 'Reminder set', message: 'We\'ll remind you 1h before departure.' });
          }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
          accessibilityRole="button"
        >
          <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
          <Text style={{ fontWeight: '700', color: colors.text }}>Set Reminder</Text>
        </Pressable>

        <Pressable
          onPress={async () => {
            try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
            router.push(`/chat/${ride.id}`);
          }}
          style={{
            backgroundColor: colors.primary,
            borderRadius: 12,
            paddingVertical: 10,
            paddingHorizontal: 18,
          }}
          accessibilityRole="button"
        >
          <Text style={{ color: '#fff', fontWeight: '800' }}>Message</Text>
        </Pressable>
      </View>

      {/* Confirmation Modals */}
      <ConfirmationModal
        visible={confirm === 'cancel'}
        title="Cancel request?"
        message="Are you sure you want to cancel your ride request?"
        confirmLabel="Cancel request"
        destructive
        onConfirm={() => cancelRequest(ride.id)}
        onClose={() => setConfirm(null)}
      />
      <ConfirmationModal
        visible={confirm === 'cancel-ride'}
        title="Cancel ride?"
        message="All passengers will be notified."
        confirmLabel="Cancel ride"
        destructive
        onConfirm={() => updateRide(ride.id, { status: 'cancelled' })}
        onClose={() => setConfirm(null)}
      />
    </>
  );
};

export default RideDetailScreen;