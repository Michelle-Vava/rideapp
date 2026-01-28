import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, Pressable, Linking } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { Card, Button, Chip } from '../../components/ui';
import { RouteMap } from '../../components/ui/MapView';
import { useRideStore, getCurrentUserId } from '../../lib/store';
import { colors, type, spacing, radius } from '../../lib/theme';
import { useTheme as useThemeHook } from '../../hooks/useTheme';
import { row } from '../../lib/ui';
import { Ride } from '../../lib/types';
import { shareRide, copyRideToClipboard, copyRideUrl, ShareRideData } from '../../lib/share';
import { useSmartToast } from '../../lib/smartToast';
import { useToastStore } from '../../lib/smartToast';
import { toastThenGo } from '../../utils/flows';

function RideMetadata({ ride }: { ride: Ride }) {
  return (
    <View style={{ gap: 16, marginBottom: spacing(3) }}>
      {/* Enhanced Quick Info Cards Row */}
      <View style={[row(12)]}>
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 100 }}
          style={{ flex: 1 }}
        >
          <Card style={{ 
            flex: 1, 
            alignItems: 'center', 
            padding: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}>
            <View style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.primary + '20',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8
            }}>
              <Ionicons name="calendar" size={24} color={colors.primary} />
            </View>
            <Text style={[type.caption, { color: colors.textSecLight, marginBottom: 4 }]}>
              Date
            </Text>
            <Text style={[type.body, { color: colors.textPriLight, fontWeight: '700' }]}>
              {new Date(ride.departureTime).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
              })}
            </Text>
          </Card>
        </MotiView>
        
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 200 }}
          style={{ flex: 1 }}
        >
          <Card style={{ 
            flex: 1, 
            alignItems: 'center', 
            padding: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}>
            <View style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.warn + '20',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8
            }}>
              <Ionicons name="people" size={24} color={colors.warn} />
            </View>
            <Text style={[type.caption, { color: colors.textSecLight, marginBottom: 4 }]}>
              Seats
            </Text>
            <Text style={[type.body, { color: colors.textPriLight, fontWeight: '700' }]}>
              {ride.availableSeats} left
            </Text>
          </Card>
        </MotiView>
        
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 300 }}
          style={{ flex: 1 }}
        >
          <Card style={{ 
            flex: 1, 
            alignItems: 'center', 
            padding: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}>
            <View style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.success + '20',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8
            }}>
              <Ionicons name="cash" size={24} color={colors.success} />
            </View>
            <Text style={[type.caption, { color: colors.textSecLight, marginBottom: 4 }]}>
              Price
            </Text>
            <Text style={[type.h2, { color: colors.success, fontWeight: '800', fontSize: 18 }]}>
              ${ride.price}
            </Text>
          </Card>
        </MotiView>
      </View>
      
      {/* Enhanced Route Details Card */}
      <MotiView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: 400 }}
      >
        <Card style={{ 
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
        }}>
          <View style={[row(spacing(3)), { alignItems: 'center', marginBottom: 16 }]}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.primary + '20',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Ionicons name="time" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[type.caption, { color: colors.textSecLight, marginBottom: 2 }]}> 
                Departure Time
              </Text>
              <Text style={[type.body, { color: colors.textPriLight, fontWeight: '600' }]}>
                {new Date(ride.departureTime).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: true 
                })}
              </Text>
            </View>
          </View>
          
          {ride.distance && (
            <View style={[row(spacing(3)), { alignItems: 'center' }]}>
              <View style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.info + '20',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Ionicons name="location" size={20} color={colors.info} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.caption, { color: colors.textSecLight, marginBottom: 2 }]}> 
                  Trip Distance
                </Text>
                <Text style={[type.body, { color: colors.textPriLight, fontWeight: '600' }]}>
                  {ride.distance} • {ride.duration || 'Duration unknown'}
                </Text>
              </View>
            </View>
          )}
        </Card>
      </MotiView>
    </View>
  );
}

function DriverCard({ ride }: { ride: Ride }) {
  const handleCallDriver = () => {
    const phoneNumber = '+1234567890';
    const { showToast } = useToastStore.getState();
    showToast({
      type: 'info',
      title: 'Call Driver',
      message: `Call ${ride.driver.name} at ${phoneNumber}?`,
      duration: 8000,
      actionLabel: 'Call',
      onAction: () => Linking.openURL(`tel:${phoneNumber}`),
      showProgress: true,
    });
  };

  const handleMessageDriver = () => {
    const { showToast } = useToastStore.getState();
    showToast({ type: 'info', title: 'Message Driver', message: 'This would open messaging.', duration: 4000 });
  };

  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ delay: 500 }}
    >
      <Card style={{ 
        marginBottom: spacing(3),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        padding: 20
      }}>
        <View style={[row(spacing(2), true), { marginBottom: 16 }]}>
          <Text style={[type.h2, { color: colors.textPriLight, fontWeight: '700' }]}>
            Driver
          </Text>
          
          <View style={[row(8)]}>
            <Pressable 
              onPress={handleMessageDriver}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.primary + '20',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Ionicons name="chatbubble" size={18} color={colors.primary} />
            </Pressable>
            
            <Pressable 
              onPress={handleCallDriver}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.success + '20',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Ionicons name="call" size={18} color={colors.success} />
            </Pressable>
          </View>
        </View>
        
        <View style={[row(spacing(3), true)]}>
          <View style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 3,
          }}>
            <Text style={{ fontSize: 24, color: 'white' }}>
              {ride.driver.avatar || '👤'}
            </Text>
          </View>
          
          <View style={{ flex: 1 }}>
            <View style={[row(spacing(2), true), { marginBottom: 8 }]}>
              <Text style={[type.h2, { color: colors.textPriLight, fontWeight: '700' }]}>
                {ride.driver.name}
              </Text>
              {ride.driver.isVerified && (
                <View style={{
                  backgroundColor: colors.success,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4
                }}>
                  <Ionicons name="checkmark-circle" size={12} color="white" />
                  <Text style={[type.caption, { color: 'white', fontWeight: '600' }]}> 
                    Verified
                  </Text>
                </View>
              )}
            </View>
            
            <View style={[row(spacing(2)), { marginBottom: 8 }]}>
              <View style={[row(4), { alignItems: 'center' }]}>
                <Ionicons name="star" size={16} color={colors.warn} />
                <Text style={[type.body, { color: colors.textPriLight, fontWeight: '600' }]}> 
                  {ride.driver.rating}
                </Text>
              </View>
              
              <View style={[row(4), { alignItems: 'center' }]}>
                <Ionicons name="car" size={16} color={colors.primary} />
                <Text style={[type.body, { color: colors.textSecLight }]}> 
                  Honda Civic • Blue
                </Text>
              </View>
            </View>
            
            <View style={[row(4), { alignItems: 'center' }]}>
              <Ionicons name="shield-checkmark" size={14} color={colors.success} />
              <Text style={[type.caption, { color: colors.textSecLight }]}> 
                Background verified • 127 trips
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </MotiView>
  );
}

function PassengersList({ ride }: { ride: Ride }) {
  if (ride.passengers.length === 0) return null;
  
  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ delay: 600 }}
    >
      <Card style={{ 
        marginBottom: spacing(3),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        padding: 20
      }}>
        <View style={[row(spacing(2), true), { marginBottom: 16 }]}>
          <Text style={[type.h2, { color: colors.textPriLight, fontWeight: '700' }]}>
            Passengers
          </Text>
          <View style={{
            backgroundColor: colors.primary + '20',
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16
          }}>
            <Text style={[type.caption, { color: colors.primary, fontWeight: '600' }]}> 
              {ride.passengers.length} joined
            </Text>
          </View>
        </View>
        
        {ride.passengers.map((passenger, index) => (
          <MotiView
            key={passenger.id}
            from={{ opacity: 0, translateX: -20 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ delay: 700 + index * 100 }}
          >
            <View style={[
              row(spacing(3), true), 
              { 
                marginBottom: index < ride.passengers.length - 1 ? 16 : 0,
                paddingBottom: index < ride.passengers.length - 1 ? 16 : 0,
                borderBottomWidth: index < ride.passengers.length - 1 ? 1 : 0,
                borderBottomColor: colors.borderLight
              }
            ]}>
              <View style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: colors.bgLightTo,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: 2,
              }}>
                <Text style={{ fontSize: 20 }}>
                  {passenger.avatar || '👤'}
                </Text>
              </View>
              
              <View style={{ flex: 1 }}>
                <View style={[row(spacing(2), true), { marginBottom: 4 }]}>
                  <Text style={[type.body, { color: colors.textPriLight, fontWeight: '600' }]}> 
                    {passenger.name}
                  </Text>
                  {passenger.isVerified && (
                    <View style={{
                      backgroundColor: colors.success,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 2
                    }}>
                      <Ionicons name="checkmark-circle" size={10} color="white" />
                      <Text style={[type.caption, { color: 'white', fontWeight: '600', fontSize: 10 }]}> 
                        Verified
                      </Text>
                    </View>
                  )}
                </View>
                
                <View style={[row(spacing(3))]}>
                  <View style={[row(4), { alignItems: 'center' }]}>
                    <Ionicons name="star" size={14} color={colors.warn} />
                    <Text style={[type.caption, { color: colors.textSecLight, fontWeight: '500' }]}> 
                      {passenger.rating}
                    </Text>
                  </View>
                  
                  <View style={[row(4), { alignItems: 'center' }]}>
                    <Ionicons name="time" size={14} color={colors.primary} />
                    <Text style={[type.caption, { color: colors.textSecLight }]}> 
                      Joined 2 min ago
                    </Text>
                  </View>
                </View>
              </View>
              
              <Pressable 
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: colors.primary + '20',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Ionicons name="chatbubble-outline" size={16} color={colors.primary} />
              </Pressable>
            </View>
          </MotiView>
        ))}
      </Card>
    </MotiView>
  );
}

export default function RideDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { rides, joinRide, leaveRide, updateRide } = useRideStore();
  const { showSuccessToast, showErrorToast, showInfoToast } = useSmartToast();
  const currentUserId = getCurrentUserId();
  const insets = useSafeAreaInsets();
  const { colors: tcolors, isDark } = useThemeHook();
  
  const ride = rides.find(r => r.id === id);
  
  if (!ride) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgLightFrom }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Ionicons name="car-outline" size={64} color={colors.textSecLight} style={{ marginBottom: 16 }} />
          <Text style={[type.h2, { color: colors.textPriLight, marginBottom: 8 }]}>Ride not found</Text>
          <Text style={[type.body, { color: colors.textSecLight, textAlign: 'center', marginBottom: 24 }]}> 
            This ride may have been removed or doesn't exist
          </Text>
          <Button label="Go Back" onPress={() => router.back()} style={{ marginTop: spacing(2) }} />
        </View>
      </SafeAreaView>
    );
  }
  
  const isDriver = ride.driverId === currentUserId;
  const isPassenger = ride.passengers.some(p => p.id === currentUserId);
  const canJoin = !isDriver && !isPassenger && ride.availableSeats > 0;
  
  const handleJoinRide = () => {
    // Random error simulation (10% chance)
    if (Math.random() < 0.1) {
      toastThenGo(
        '❌ Driver stopped accepting passengers',
        'Try contacting the driver directly',
        '/(tabs)/',
        'error'
      );
      return;
    }
    
    const success = joinRide(ride.id, currentUserId);
    if (success) {
      toastThenGo(
        '🎉 Ride request sent successfully!',
        'Navigate to your trips to track status',
        '/(tabs)/trips',
        'success'
      );
    } else {
      toastThenGo(
        '❌ Unable to join ride',
        'Please try again or contact support',
        '/(tabs)/',
        'error'
      );
    }
  };
  
  const handleLeaveRide = () => {
    leaveRide(ride.id, currentUserId);
    toastThenGo(
      '✅ You left the ride',
      'Browse more rides on the home screen',
      '/(tabs)/',
      'info'
    );
  };
  
  const handleDuplicateRide = () => {
    toastThenGo(
      '📋 Creating similar ride...',
      'Pre-filling details from this ride',
      '/(tabs)/create',
      'info'
    );
  };
  
  const handleCloseRide = () => {
    updateRide(ride.id, { status: 'cancelled' });
    toastThenGo(
      '🔒 Ride closed successfully',
      'Returning to home screen',
      '/(tabs)/',
      'info'
    );
  };

  const handleShareRide = async () => {
    const shareData: ShareRideData = {
      id: ride.id,
      origin: ride.origin,
      destination: ride.destination,
      dateISO: ride.departureTime,
      price: ride.price,
      seatsLeft: ride.availableSeats,
    };
    
    await shareRide(shareData);
  };

  const handleCopyLink = async () => {
    const shareData: ShareRideData = {
      id: ride.id,
      origin: ride.origin,
      destination: ride.destination,
      dateISO: ride.departureTime,
      price: ride.price,
      seatsLeft: ride.availableSeats,
    };
    
    await copyRideUrl(shareData);
  };
  
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgLightFrom }}>
      {/* Enhanced Navigation Header */}
      <MotiView
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        style={{
          paddingHorizontal: spacing(2),
          paddingVertical: spacing(2),
          backgroundColor: colors.surfaceLight,
          borderBottomWidth: 1,
          borderBottomColor: colors.borderLight,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <View style={[row(spacing(2), true)]}>
          <Pressable 
            onPress={() => router.back()}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.bgLightTo,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Ionicons name="arrow-back" size={20} color={colors.textPriLight} />
          </Pressable>
          
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[type.h2, { color: colors.textPriLight, fontWeight: '700' }]}> 
              Ride Details
            </Text>
            <Text style={[type.caption, { color: colors.textSecLight }]}> 
              {ride.origin} → {ride.destination}
            </Text>
          </View>
          
          <View style={[row(8)]}>
            <Pressable 
              onPress={handleShareRide} 
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.primary + '20',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Share ride"
              accessibilityHint="Double tap to share this ride with others"
            >
              <Ionicons name="share-outline" size={20} color={colors.primary} />
            </Pressable>
            
            <Pressable 
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.warn + '20',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Ionicons name="bookmark-outline" size={20} color={colors.warn} />
            </Pressable>
          </View>
        </View>
      </MotiView>
      
      <ScrollView 
        // Ensure content clears the bottom action area and system/home indicator
        contentContainerStyle={{ 
          padding: spacing(2),
          paddingBottom: 220 + (insets?.bottom || 0),
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        {/* Enhanced Map Card */}
        <MotiView
          from={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 100 }}
        >
          <Card style={{ 
            marginBottom: spacing(3),
            padding: 0,
            overflow: 'hidden',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 6,
          }}>
            <RouteMap origin={ride.origin} destination={ride.destination} />
            
            {/* Route Summary Overlay */}
            <View style={{
              position: 'absolute',
              top: 16,
              left: 16,
              right: 16,
              backgroundColor: 'rgba(255,255,255,0.95)',
              borderRadius: 12,
              padding: 12,
            }}>
              <View style={[row(8), { alignItems: 'center' }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[type.caption, { color: colors.textSecLight, marginBottom: 2 }]}> 
                    From
                  </Text>
                  <Text style={[type.body, { color: colors.textPriLight, fontWeight: '600' }]} numberOfLines={1}>
                    {ride.origin}
                  </Text>
                </View>
                
                <View style={{
                  width: 32,
                  height: 2,
                  backgroundColor: colors.primary,
                  borderRadius: 1,
                  position: 'relative'
                }}>
                  <View style={{
                    position: 'absolute',
                    right: -4,
                    top: -3,
                    width: 8,
                    height: 8,
                    borderTopWidth: 2,
                    borderRightWidth: 2,
                    borderColor: colors.primary,
                    transform: [{ rotate: '45deg' }]
                  }} />
                </View>
                
                <View style={{ flex: 1 }}>
                  <Text style={[type.caption, { color: colors.textSecLight, marginBottom: 2 }]}> 
                    To
                  </Text>
                  <Text style={[type.body, { color: colors.textPriLight, fontWeight: '600' }]} numberOfLines={1}>
                    {ride.destination}
                  </Text>
                </View>
              </View>
            </View>
          </Card>
        </MotiView>
        
        <RideMetadata ride={ride} />
        <DriverCard ride={ride} />
        <PassengersList ride={ride} />
      </ScrollView>
      
      {/* Enhanced Bottom Action Area (theme-aware) */}
      <MotiView
        from={{ opacity: 0, translateY: 100 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: 800 }}
        style={{
          position: 'absolute',
          // Nudge above home indicator and match panel padding
          bottom: Math.max(insets?.bottom || 0, 0),
          left: 0,
          right: 0,
          backgroundColor: isDark ? tcolors.surface : '#F9FAFB',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          paddingTop: spacing(3),
          paddingHorizontal: spacing(2),
          paddingBottom: spacing(2) + (insets?.bottom || 0),
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 8,
          borderTopWidth: 1,
          borderTopColor: tcolors.border,
        }}
      >
        {/* Share options row */}
        <View style={[row(spacing(2)), { marginBottom: spacing(3) }]}>
          <Pressable 
            onPress={handleShareRide}
            style={{
              flex: 1,
              backgroundColor: colors.bgLightTo,
              borderRadius: 16,
              paddingVertical: 14,
              paddingHorizontal: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              borderWidth: 1,
              borderColor: colors.borderLight
            }}
          >
            <Ionicons name="share-outline" size={18} color={colors.primary} />
            <Text style={[type.body, { color: colors.primary, fontWeight: '600' }]}> 
              Share Ride
            </Text>
          </Pressable>
          
          <Pressable 
            onPress={handleCopyLink}
            style={{
              flex: 1,
              backgroundColor: colors.bgLightTo,
              borderRadius: 16,
              paddingVertical: 14,
              paddingHorizontal: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              borderWidth: 1,
              borderColor: colors.borderLight
            }}
          >
            <Ionicons name="copy-outline" size={18} color={colors.primary} />
            <Text style={[type.body, { color: colors.primary, fontWeight: '600' }]}> 
              Copy Link
            </Text>
          </Pressable>
        </View>

        {/* Primary action buttons */}
        {canJoin && (
          <Pressable
            onPress={handleJoinRide}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 16,
              paddingVertical: 18,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <View style={[row(8), { alignItems: 'center' }]}>
              <Ionicons name="add-circle" size={20} color={isDark ? '#fff' : '#000'} />
              <Text style={[type.h2, { color: isDark ? '#fff' : '#000', fontWeight: '700' }]}> 
                Join Ride - ${ride.price}
              </Text>
            </View>
          </Pressable>
        )}
        
        {isPassenger && (
          <Pressable
            onPress={handleLeaveRide}
            style={{
              backgroundColor: colors.danger,
              borderRadius: 16,
              paddingVertical: 18,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: colors.danger,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <View style={[row(8), { alignItems: 'center' }]}>
              <Ionicons name="remove-circle" size={20} color="white" />
              <Text style={[type.h2, { color: 'white', fontWeight: '700' }]}> 
                Cancel Request
              </Text>
            </View>
          </Pressable>
        )}
        
        {isDriver && (
          <View style={row(spacing(2))}>
            <Pressable
              onPress={handleDuplicateRide}
              style={{
                flex: 1,
                backgroundColor: colors.bgLightTo,
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: colors.primary,
              }}
            >
              <View style={[row(6), { alignItems: 'center' }]}>
                <Ionicons name="copy" size={18} color={colors.primary} />
                <Text style={[type.body, { color: colors.primary, fontWeight: '600' }]}> 
                  Duplicate
                </Text>
              </View>
            </Pressable>
            
            <Pressable
              onPress={handleCloseRide}
              style={{
                flex: 1,
                backgroundColor: colors.danger,
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: colors.danger,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 4,
              }}
            >
              <View style={[row(6), { alignItems: 'center' }]}>
                <Ionicons name="close-circle" size={18} color="white" />
                <Text style={[type.body, { color: 'white', fontWeight: '600' }]}> 
                  Close Ride
                </Text>
              </View>
            </Pressable>
          </View>
        )}
      </MotiView>
    </SafeAreaView>
  );
}
