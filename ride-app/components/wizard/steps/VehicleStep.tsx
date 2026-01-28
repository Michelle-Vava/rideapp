// components/wizard/steps/VehicleStep.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../ui/Card';
import { VehiclePicker } from '../../ui/VehiclePicker';
import { shortId } from '../../../lib/format';
import { useTheme } from '../../../hooks/useTheme';

interface VehicleStepProps {
  vehicleMake: string;
  vehicleModel: string;
  vehicleColor: string;
  notes: string;
  onVehicleMakeChange: (make: string) => void;
  onVehicleModelChange: (model: string) => void;
  onVehicleColorChange: (color: string) => void;
  onNotesChange: (notes: string) => void;
}

export default function VehicleStep({ 
  vehicleMake,
  vehicleModel,
  vehicleColor,
  notes,
  onVehicleMakeChange,
  onVehicleModelChange,
  onVehicleColorChange,
  onNotesChange,
}: VehicleStepProps) {
  const { colors, isDark } = useTheme();

  const popularMakes = [
    'Toyota', 'Honda', 'Ford', 'Chevrolet', 'Nissan', 
    'BMW', 'Mercedes', 'Audi', 'Volkswagen', 'Hyundai'
  ];

  const commonColors = [
    { name: 'White', value: 'white', color: '#FFFFFF' },
    { name: 'Black', value: 'black', color: '#1F2937' },
    { name: 'Silver', value: 'silver', color: '#9CA3AF' },
    { name: 'Gray', value: 'gray', color: '#6B7280' },
    { name: 'Red', value: 'red', color: '#EF4444' },
    { name: 'Blue', value: 'blue', color: '#3B82F6' },
    { name: 'Green', value: 'green', color: '#10B981' },
    { name: 'Other', value: 'other', color: '#8B5CF6' },
  ];

  const VehicleInfoSection = () => (
    <View style={styles.section}>
      <Text style={[
        styles.sectionTitle,
        { color: colors.text }
      ]}>
        Vehicle Information
      </Text>
      <Text style={[
        styles.sectionSubtitle,
        { color: colors.textSecondary }
      ]}>
        Help passengers identify your car
      </Text>

      {/* Existing vehicles quick-pick (summaries) */}
      <VehiclePicker
        value={undefined}
        onChange={(vehId) => {
          // In a real app, you’d fetch by id to hydrate details.
          // For now, we leave manual fields as-is and let the user confirm.
        }}
      />

      {/* Make */}
      <View style={styles.inputGroup}>
        <Text style={[
          styles.inputLabel,
          { color: isDark ? colors.textPriDark : colors.textPriLight }
        ]}>
          Make *
        </Text>
        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
              borderColor: isDark ? colors.borderDark : colors.borderLight,
              color: isDark ? colors.textPriDark : colors.textPriLight,
            }
          ]}
          value={vehicleMake}
          onChangeText={onVehicleMakeChange}
          placeholder="e.g., Toyota"
          placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
        />
        
        {/* Popular makes */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestionsScroll}
        >
          {popularMakes.map((make) => (
            <Pressable
              key={make}
              onPress={() => onVehicleMakeChange(make)}
              style={[
                styles.suggestionChip,
                vehicleMake === make && styles.selectedChip,
                {
                  backgroundColor: vehicleMake === make 
                    ? colors.primary 
                    : (isDark ? colors.surfaceDark : colors.surfaceLight),
                  borderColor: isDark ? colors.borderDark : colors.borderLight,
                }
              ]}
            >
              <Text style={[
                styles.suggestionText,
                { 
                  color: vehicleMake === make 
                    ? '#FFFFFF' 
                    : (isDark ? colors.textPriDark : colors.textPriLight) 
                }
              ]}>
                {make}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Model */}
      <View style={styles.inputGroup}>
        <Text style={[
          styles.inputLabel,
          { color: isDark ? colors.textPriDark : colors.textPriLight }
        ]}>
          Model *
        </Text>
        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
              borderColor: isDark ? colors.borderDark : colors.borderLight,
              color: isDark ? colors.textPriDark : colors.textPriLight,
            }
          ]}
          value={vehicleModel}
          onChangeText={onVehicleModelChange}
          placeholder="e.g., Camry"
          placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
        />
      </View>
    </View>
  );

  const ColorSection = () => (
    <View style={styles.section}>
      <Text style={[
        styles.sectionTitle,
        { color: isDark ? colors.textPriDark : colors.textPriLight }
      ]}>
        Vehicle Color
      </Text>
      
      <View style={styles.colorGrid}>
        {commonColors.map((colorOption) => (
          <Pressable
            key={colorOption.value}
            onPress={() => onVehicleColorChange(colorOption.value)}
            style={[
              styles.colorCard,
              vehicleColor === colorOption.value && styles.selectedColorCard,
              {
                backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
                borderColor: vehicleColor === colorOption.value 
                  ? colors.primary 
                  : (isDark ? colors.borderDark : colors.borderLight),
              }
            ]}
          >
            <View style={[
              styles.colorSwatch,
              { backgroundColor: colorOption.color },
              colorOption.value === 'white' && { borderWidth: 1, borderColor: '#E5E7EB' }
            ]} />
            <Text style={[
              styles.colorName,
              { color: isDark ? colors.textPriDark : colors.textPriLight }
            ]}>
              {colorOption.name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const NotesSection = () => (
    <View style={styles.section}>
      <Text style={[
        styles.sectionTitle,
        { color: isDark ? colors.textPriDark : colors.textPriLight }
      ]}>
        Additional Notes
      </Text>
      <Text style={[
        styles.sectionSubtitle,
        { color: isDark ? colors.textSecDark : colors.textSecLight }
      ]}>
        Any special instructions or details for passengers (optional)
      </Text>
      
      <TextInput
        style={[
          styles.textArea,
          {
            backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
            borderColor: isDark ? colors.borderDark : colors.borderLight,
            color: isDark ? colors.textPriDark : colors.textPriLight,
          }
        ]}
        value={notes}
        onChangeText={onNotesChange}
        placeholder="e.g., I'll be parked near the main entrance, look for the car with bike rack"
        placeholderTextColor={isDark ? colors.textSecDark : colors.textSecLight}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
      />
    </View>
  );

  const PreviewCard = () => {
    if (!vehicleMake || !vehicleModel) return null;
    
    return (
      <View style={styles.section}>
        <Card style={[
          styles.previewCard,
          { backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight }
        ]}>
          <View style={styles.previewHeader}>
            <Ionicons 
              name="car" 
              size={20} 
              color={colors.primary} 
            />
            <Text style={[
              styles.previewTitle,
              { color: isDark ? colors.textPriDark : colors.textPriLight }
            ]}>
              How passengers will see your vehicle
            </Text>
          </View>
          
          <View style={styles.previewContent}>
            <Text style={[
              styles.previewVehicle,
              { color: isDark ? colors.textPriDark : colors.textPriLight }
            ]}>
              {vehicleColor && vehicleColor !== 'other' 
                ? `${vehicleColor.charAt(0).toUpperCase() + vehicleColor.slice(1)} ` 
                : ''
              }{vehicleMake} {vehicleModel}
            </Text>
            {notes && (
              <Text style={[
                styles.previewNotes,
                { color: isDark ? colors.textSecDark : colors.textSecLight }
              ]}>
                "{notes}"
              </Text>
            )}
          </View>
        </Card>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Vehicle Details
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Help passengers identify your vehicle
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        <VehicleInfoSection />
        <ColorSection />
        <NotesSection />
        <PreviewCard />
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
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  textInput: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: 12,
  },
  textArea: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 80,
  },
  suggestionsScroll: {
    paddingRight: 24,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  selectedChip: {
    borderWidth: 2,
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorCard: {
    width: 80,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  selectedColorCard: {
    borderWidth: 2,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginBottom: 8,
  },
  colorName: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  previewCard: {
    padding: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  previewContent: {
    paddingLeft: 28,
  },
  previewVehicle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  previewNotes: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
});