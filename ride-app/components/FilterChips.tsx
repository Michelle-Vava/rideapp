// components/FilterChips.tsx
import React from 'react';
import { View, Pressable, Text, ScrollView } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/colors';

export interface Chip {
  id: string;
  label: string;
}

interface FilterChipsProps {
  chips: Chip[];
  activeIds: string[];
  onToggle: (id: string) => void;
}

function FilterChip({
  chip,
  isActive,
  onPress,
}: {
  chip: Chip;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${chip.label} filter`}
      accessibilityHint={isActive ? "Double tap to deactivate filter" : "Double tap to activate filter"}
      accessibilityState={{ selected: isActive }}
      style={({ pressed }) => ({
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: isActive ? colors.primary : colors.borderLight,
        backgroundColor: isActive ? colors.primary + '10' : colors.surfaceLight,
        marginRight: spacing.sm,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <Text
        style={[
          typography.caption,
          {
            color: isActive ? colors.primary : colors.textSecLight,
            fontWeight: isActive ? '600' : '500',
          },
        ]}
      >
        {chip.label}
      </Text>
    </Pressable>
  );
}

export function FilterChips({ chips, activeIds, onToggle }: FilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: spacing.md }}
      style={{ flexGrow: 0 }}
    >
      {chips.map((chip) => (
        <FilterChip
          key={chip.id}
          chip={chip}
          isActive={activeIds.includes(chip.id)}
          onPress={() => onToggle(chip.id)}
        />
      ))}
    </ScrollView>
  );
}