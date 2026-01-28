// components/wizard/steps/ReviewStep.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../ui/Card';
import { useTheme } from '../../../hooks/useTheme';

interface ReviewStepProps {
  origin: string;
  destination: string;
  date: string;
  time: string;
  seats: number;
  price: number;
  vehicleMake: string;
  vehicleModel: string;
  vehicleColor: string;
  notes: string;
}

export default function ReviewStep({ 
  origin,
  destination,
  date,
  time,
  seats,
  price,
  vehicleMake,
  vehicleModel,
  vehicleColor,
  notes,
}: ReviewStepProps) {
  const { colors, isDark } = useTheme();

  const formatDateTime = () => {
    const dateTime = new Date(date + 'T' + time);
    return {
      date: dateTime.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
      }),
      time: dateTime.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };

  const { date: formattedDate, time: formattedTime } = formatDateTime();
  const totalEarnings = seats * price;

  const ReviewSection = ({ 
    icon, 
    title, 
    children 
  }: { 
    icon: keyof typeof Ionicons.glyphMap; 
    title: string; 
    children: React.ReactNode;
  }) => (
    <Card style={[
      styles.reviewCard,
      { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }
    ]}>
      <View style={styles.reviewHeader}>
        <View style={[
          styles.iconContainer,
          { backgroundColor: isDark ? colors.primary + '20' : colors.primary + '15' }
        ]}>
          <Ionicons 
            name={icon} 
            size={20} 
            color={colors.primary} 
          />
        </View>
        <Text style={[
          styles.reviewTitle,
          { color: isDark ? colors.textPriDark : colors.textPriLight }
        ]}>
          {title}
        </Text>
      </View>
      <View style={styles.reviewContent}>
        {children}
      </View>
    </Card>
  );

  const DetailRow = ({ 
    label, 
    value, 
    highlight = false 
  }: { 
    label: string; 
    value: string; 
    highlight?: boolean;
  }) => (
    <View style={styles.detailRow}>
      <Text style={[
        styles.detailLabel,
        { color: isDark ? colors.textSecDark : colors.textSecLight }
      ]}>
        {label}
      </Text>
      <Text style={[
        styles.detailValue,
        highlight && styles.highlightValue,
        { 
          color: highlight 
            ? colors.success 
            : (isDark ? colors.textPriDark : colors.textPriLight) 
        }
      ]}>
        {value}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Route & Schedule */}
      <ReviewSection icon="map" title="Trip Details">
        <DetailRow label="From" value={origin} />
        <DetailRow label="To" value={destination} />
        <View style={styles.separator} />
        <DetailRow label="Date" value={formattedDate} />
        <DetailRow label="Departure" value={formattedTime} />
      </ReviewSection>

      {/* Pricing & Seats */}
      <ReviewSection icon="people" title="Seats & Pricing">
        <DetailRow label="Available seats" value={`${seats} ${seats === 1 ? 'passenger' : 'passengers'}`} />
        <DetailRow label="Price per person" value={`$${price}`} />
        <View style={styles.separator} />
        <DetailRow label="Potential earnings" value={`$${totalEarnings}`} highlight />
      </ReviewSection>

      {/* Vehicle Information */}
      {(vehicleMake || vehicleModel || vehicleColor) && (
        <ReviewSection icon="car" title="Vehicle">
          {vehicleMake && vehicleModel && (
            <DetailRow 
              label="Vehicle" 
              value={`${vehicleColor && vehicleColor !== 'other' 
                ? vehicleColor.charAt(0).toUpperCase() + vehicleColor.slice(1) + ' ' 
                : ''
              }${vehicleMake} ${vehicleModel}`} 
            />
          )}
          {notes && (
            <>
              <View style={styles.separator} />
              <View style={styles.notesContainer}>
                <Text style={[
                  styles.detailLabel,
                  { color: isDark ? colors.textSecDark : colors.textSecLight }
                ]}>
                  Additional notes
                </Text>
                <Text style={[
                  styles.notesText,
                  { color: isDark ? colors.textPriDark : colors.textPriLight }
                ]}>
                  "{notes}"
                </Text>
              </View>
            </>
          )}
        </ReviewSection>
      )}

      {/* Publish Summary */}
      <Card style={[
        styles.publishCard,
        { backgroundColor: colors.primary }
      ]}>
        <View style={styles.publishHeader}>
          <Ionicons 
            name="checkmark-circle" 
            size={24} 
            color="#FFFFFF" 
          />
          <Text style={styles.publishTitle}>
            Ready to Publish
          </Text>
        </View>
        <Text style={styles.publishSubtitle}>
          Your ride will be visible to passengers immediately after publishing. 
          You'll receive notifications when someone requests to join.
        </Text>
        
        <View style={styles.publishStats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{seats}</Text>
            <Text style={styles.statLabel}>seats</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>${price}</Text>
            <Text style={styles.statLabel}>per person</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>${totalEarnings}</Text>
            <Text style={styles.statLabel}>potential</Text>
          </View>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  reviewCard: {
    marginBottom: 16,
    padding: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  reviewContent: {
    paddingLeft: 44,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
  },
  highlightValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    marginVertical: 8,
  },
  notesContainer: {
    paddingTop: 8,
  },
  notesText: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
    marginTop: 4,
  },
  publishCard: {
    padding: 20,
    marginBottom: 24,
  },
  publishHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  publishTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  publishSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    lineHeight: 20,
    marginBottom: 20,
  },
  publishStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
    fontWeight: '500',
  },
});