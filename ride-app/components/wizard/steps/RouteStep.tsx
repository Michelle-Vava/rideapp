import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Dropdown } from '../../ui/Dropdown';
import { Card } from '../../ui/Card';
import { useTheme } from '../../../hooks/useTheme';

interface RouteStepProps {
  origin?: string;
  destination?: string;
  onOriginChange?: (origin: string) => void;
  onDestinationChange?: (destination: string) => void;
  onNext?: () => void;
  onBack?: () => void;
}

const popularRoutes = [
  { from: 'Downtown', to: 'Airport' },
  { from: 'University', to: 'Mall' },
  { from: 'Train Station', to: 'Business District' },
  { from: 'Hospital', to: 'Suburbs' },
];

const locations = [
  'Downtown',
  'Airport',
  'University',
  'Mall',
  'Train Station',
  'Business District',
  'Hospital',
  'Suburbs',
  'Shopping Center',
  'Park',
  'Beach',
  'Stadium',
  'Convention Center',
  'Library',
  'Museum',
];

export default function RouteStep({ 
  origin = '',
  destination = '',
  onOriginChange,
  onDestinationChange,
  onNext, 
  onBack 
}: RouteStepProps) {
  const { colors, isDark } = useTheme();
  const [fromLocation, setFromLocation] = useState(origin);
  const [toLocation, setToLocation] = useState(destination);

  const handleFromLocationChange = (location: string) => {
    setFromLocation(location);
    onOriginChange?.(location);
  };

  const handleToLocationChange = (location: string) => {
    setToLocation(location);
    onDestinationChange?.(location);
  };

  const handleSwapLocations = () => {
    const temp = fromLocation;
    handleFromLocationChange(toLocation);
    handleToLocationChange(temp);
  };

  const handlePopularRouteSelect = (route: { from: string; to: string }) => {
    handleFromLocationChange(route.from);
    handleToLocationChange(route.to);
  };

  const canProceed = fromLocation && toLocation && fromLocation !== toLocation;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Where are you going?
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Set your pickup and destination locations to find riders
      </Text>

      <Card style={styles.routeCard}>
        <View style={styles.routeInputs}>
          <View style={styles.inputRow}>
            <View style={[styles.routeIndicator, styles.originDot]} />
            <View style={styles.inputContainer}>
              <Dropdown
                placeholder="Pickup location"
                value={fromLocation}
                onSelect={handleFromLocationChange}
                options={locations}
              />
            </View>
          </View>

          <View style={styles.swapContainer}>
            <TouchableOpacity
              style={[
                styles.swapButton,
                { backgroundColor: colors.surface }
              ]}
              onPress={handleSwapLocations}
            >
              <Ionicons
                name="swap-vertical"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputRow}>
            <View style={[styles.routeIndicator, styles.destinationDot]} />
            <View style={styles.inputContainer}>
              <Dropdown
                placeholder="Destination"
                value={toLocation}
                onSelect={handleToLocationChange}
                options={locations}
              />
            </View>
          </View>
        </View>
      </Card>

      <View style={styles.popularSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Popular Routes
        </Text>
        <View style={styles.popularRoutes}>
          {popularRoutes.map((route, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.popularRoute,
                { 
                  backgroundColor: colors.surface,
                  borderColor: isDark ? colors.border : 'rgba(0,0,0,0.1)',
                }
              ]}
              onPress={() => handlePopularRouteSelect(route)}
            >
              <Text style={[styles.routeText, { color: colors.text }]}>
                {route.from} → {route.to}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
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
  routeCard: {
    padding: 20,
    marginBottom: 24,
  },
  routeInputs: {
    position: 'relative',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  routeIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 28,
    marginRight: 16,
  },
  originDot: {
    backgroundColor: '#10B981',
  },
  destinationDot: {
    backgroundColor: '#EF4444',
  },
  inputContainer: {
    flex: 1,
  },
  swapContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  swapButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 28,
  },
  popularSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  popularRoutes: {
    gap: 12,
  },
  popularRoute: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  routeText: {
    fontSize: 16,
    fontWeight: '500',
  },
});