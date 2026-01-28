// components/ui/Dropdown.tsx
import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { colors } from '../../theme/colors';

interface DropdownProps {
  value: string;
  onSelect: (value: string) => void;
  options: string[];
  placeholder: string;
  label?: string;
}

export function Dropdown({ value, onSelect, options, placeholder, label }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleSelect = (option: string) => {
    onSelect(option);
    setIsOpen(false);
  };

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[
          styles.label,
          { color: isDark ? colors.textSecDark : colors.textSecLight }
        ]}>
          {label}
        </Text>
      )}
      
      <Pressable
        style={[
          styles.trigger,
          {
            backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
            borderColor: isDark ? colors.borderDark : colors.borderLight,
          }
        ]}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text style={[
          styles.triggerText,
          { color: value ? (isDark ? colors.textPriDark : colors.textPriLight) : (isDark ? colors.textSecDark : colors.textSecLight) }
        ]}>
          {value || placeholder}
        </Text>
        <MotiView
          animate={{ rotate: isOpen ? '180deg' : '0deg' }}
          transition={{ type: 'timing', duration: 200 }}
        >
          <Ionicons 
            name="chevron-down" 
            size={20} 
            color={isDark ? colors.textSecDark : colors.textSecLight} 
          />
        </MotiView>
      </Pressable>

      {isOpen && (
        <MotiView
          from={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 200 }}
          style={[
            styles.dropdown,
            {
              backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
              borderColor: isDark ? colors.borderDark : colors.borderLight,
            }
          ]}
        >
          <ScrollView style={styles.optionsList} nestedScrollEnabled>
            {options.map((option, index) => (
              <Pressable
                key={index}
                style={[
                  styles.option,
                  value === option && {
                    backgroundColor: isDark ? colors.primary + '20' : colors.primary + '20'
                  }
                ]}
                onPress={() => handleSelect(option)}
              >
                <Text style={[
                  styles.optionText,
                  { 
                    color: isDark ? colors.textPriDark : colors.textPriLight,
                    fontWeight: value === option ? '600' : '400'
                  }
                ]}>
                  {option}
                </Text>
                {value === option && (
                  <Ionicons 
                    name="checkmark" 
                    size={18} 
                    color={isDark ? colors.primary : colors.primary} 
                  />
                )}
              </Pressable>
            ))}
          </ScrollView>
        </MotiView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  triggerText: {
    fontSize: 16,
    flex: 1,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 9999,
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 200,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 20,
  },
  optionsList: {
    flex: 1,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
});