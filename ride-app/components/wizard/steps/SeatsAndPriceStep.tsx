// components/wizard/steps/SeatsAndPriceStep.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../ui/Card';
import { useTheme } from '../../../hooks/useTheme';

interface SeatsAndPriceStepProps {
  seats: number;
  price: number;
  onSeatsChange: (seats: number) => void;
  onPriceChange: (price: number) => void;
}

export default function SeatsAndPriceStep({ 
  seats, 
  price, 
  onSeatsChange, 
  onPriceChange 
}: SeatsAndPriceStepProps) {
  const { colors, isDark } = useTheme();

  const seatOptions = [1, 2, 3, 4, 5, 6];
  const priceOptions = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

  const SeatSelector = () => (
    <View style={styles.section}>
      <Text style={[
        styles.sectionTitle,
        { color: colors.text }
      ]}>
        Available Seats
      </Text>
      <Text style={[
        styles.sectionSubtitle,
        { color: colors.textSecondary }
      ]}>
        How many passengers can you take?
      </Text>
      
      <View style={styles.optionsGrid}>
        {seatOptions.map((seatOption) => (
          <Pressable
            key={seatOption}
            onPress={() => onSeatsChange(seatOption)}
            style={[
              styles.optionCard,
              seats === seatOption && styles.selectedCard,
              {
                backgroundColor: seats === seatOption 
                  ? colors.primary 
                  : colors.surface,
                borderColor: seats === seatOption 
                  ? colors.primary 
                  : colors.border,
              }
            ]}
          >
            <View style={styles.seatIcon}>
              <Ionicons 
                name="people" 
                size={24} 
                color={seats === seatOption 
                  ? '#FFFFFF' 
                  : colors.textSecondary
                } 
              />
            </View>
            <Text style={[
              styles.optionNumber,
              { 
                color: seats === seatOption 
                  ? '#FFFFFF' 
                  : colors.text
              }
            ]}>
              {seatOption}
            </Text>
            <Text style={[
              styles.optionLabel,
              { 
                color: seats === seatOption 
                  ? '#FFFFFF' 
                  : colors.textSecondary
              }
            ]}>
              {seatOption === 1 ? 'seat' : 'seats'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const PriceSelector = () => (
    <View style={styles.section}>
      <Text style={[
        styles.sectionTitle,
        { color: colors.text }
      ]}>
        Price per Person
      </Text>
      <Text style={[
        styles.sectionSubtitle,
        { color: colors.textSecondary }
      ]}>
        Set a fair price for each passenger
      </Text>
      
      <View style={styles.priceGrid}>
        {priceOptions.map((priceOption) => (
          <Pressable
            key={priceOption}
            onPress={() => onPriceChange(priceOption)}
            style={[
              styles.priceCard,
              price === priceOption && styles.selectedPriceCard,
              {
                backgroundColor: price === priceOption 
                  ? colors.primary 
                  : colors.surface,
                borderColor: price === priceOption 
                  ? colors.primary 
                  : colors.border,
              }
            ]}
          >
            <Text style={[
              styles.priceAmount,
              { 
                color: price === priceOption 
                  ? '#FFFFFF' 
                  : colors.text
              }
            ]}>
              ${priceOption}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const Summary = () => {
    const totalEarnings = seats * price;
    
    return (
      <View style={styles.section}>
        <Card style={[
          styles.summaryCard,
          { backgroundColor: colors.surface }
        ]}>
          <View style={styles.summaryHeader}>
            <Ionicons 
              name="calculator" 
              size={20} 
              color={colors.primary} 
            />
            <Text style={[
              styles.summaryTitle,
              { color: colors.text }
            ]}>
              Trip Summary
            </Text>
          </View>
          
          <View style={styles.summaryDetails}>
            <View style={styles.summaryRow}>
              <Text style={[
                styles.summaryLabel,
                { color: colors.textSecondary }
              ]}>
                Available seats:
              </Text>
              <Text style={[
                styles.summaryValue,
                { color: colors.text }
              ]}>
                {seats} {seats === 1 ? 'passenger' : 'passengers'}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={[
                styles.summaryLabel,
                { color: colors.textSecondary }
              ]}>
                Price per person:
              </Text>
              <Text style={[
                styles.summaryValue,
                { color: colors.text }
              ]}>
                ${price}
              </Text>
            </View>
            
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={[
                styles.summaryLabel,
                styles.totalLabel,
                { color: colors.text }
              ]}>
                Maximum earnings:
              </Text>
              <Text style={[
                styles.summaryValue,
                styles.totalValue,
                { color: colors.primary }
              ]}>
                ${totalEarnings}
              </Text>
            </View>
          </View>
        </Card>
      </View>
    );
  };
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Seats & Pricing
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Set how many passengers you can take and your price
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        <SeatSelector />
        <PriceSelector />
        {seats > 0 && price > 0 && <Summary />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    lineHeight: 22,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionCard: {
    width: 100,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  selectedCard: {
    borderWidth: 2,
  },
  seatIcon: {
    marginBottom: 8,
  },
  optionNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  optionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  priceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  priceCard: {
    width: 70,
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedPriceCard: {
    borderWidth: 2,
  },
  priceAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  summaryCard: {
    padding: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  summaryDetails: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
});