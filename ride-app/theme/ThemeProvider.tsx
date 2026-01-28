// theme/ThemeProvider.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEMO_MODE } from '../store';

type Theme = 'light' | 'dark' | 'system';
type ColorScheme = 'light' | 'dark';

interface ThemeColors {
  background: string;
  surface: string;
  primary: string; // default primary (passenger blue)
  secondary: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  roleDriver?: string; // optional driver accent
  rolePassenger?: string; // optional passenger accent
}

const lightColors: ThemeColors = {
  background: '#FFFFFF',
  surface: '#F5F8FF',
  primary: '#3B6EFF',
  secondary: '#6B7280',
  text: '#111827',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  error: '#EF4444',
  success: '#2ECC71',
  warning: '#F4A236',
  roleDriver: '#F97316', // orange-500
  rolePassenger: '#3B6EFF',
};

const darkColors: ThemeColors = {
  background: '#111827',
  surface: '#1F2937',
  primary: '#6BA8FF',
  secondary: '#9CA3AF',
  text: '#F9FAFB',
  textSecondary: '#9CA3AF',
  border: '#374151',
  error: '#EF4444',
  success: '#2ECC71',
  warning: '#F4A236',
  roleDriver: '#FB923C', // orange-400 (contrast in dark)
  rolePassenger: '#6BA8FF',
};

type TabIndicatorStyle = 'dot' | 'underline';

interface ThemeContextType {
  theme: ColorScheme;
  colors: ThemeColors;
  setTheme: (theme: Theme) => void;
  userTheme: Theme;
  tabIndicatorStyle: TabIndicatorStyle;
  setTabIndicatorStyle: (style: TabIndicatorStyle) => void;
  roleAccent: (role: 'driver' | 'passenger') => string;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Default to light theme by default
  const [userTheme, setUserTheme] = useState<Theme>('light');
  const [systemTheme, setSystemTheme] = useState<ColorScheme>(
    Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'
  );
  const [tabIndicatorStyle, setTabIndicatorStyleState] = useState<TabIndicatorStyle>('underline');

  // Load saved theme preference
  useEffect(() => {
    const loadTheme = async () => {
      try {
        if (DEMO_MODE) {
          // Ephemeral demo: default to light, don't read storage
          setUserTheme('light');
          setTabIndicatorStyleState('underline');
          return;
        }
        const savedTheme = await AsyncStorage.getItem('theme');
        if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
          setUserTheme(savedTheme as Theme);
        } else {
          // No saved theme, persist light by default
          await AsyncStorage.setItem('theme', 'light');
          setUserTheme('light');
        }
        const savedIndicator = await AsyncStorage.getItem('tabIndicatorStyle');
        if (savedIndicator && (savedIndicator === 'dot' || savedIndicator === 'underline')) {
          setTabIndicatorStyleState(savedIndicator as TabIndicatorStyle);
        }
      } catch (error) {
        console.log('Error loading theme:', error);
      }
    };
    loadTheme();
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemTheme(colorScheme === 'dark' ? 'dark' : 'light');
    });

    return () => subscription?.remove();
  }, []);

  const setTheme = async (newTheme: Theme) => {
    try {
      setUserTheme(newTheme);
      if (!DEMO_MODE) {
        await AsyncStorage.setItem('theme', newTheme);
      }
    } catch (error) {
      console.log('Error saving theme:', error);
    }
  };

  const setTabIndicatorStyle = async (style: TabIndicatorStyle) => {
    try {
      setTabIndicatorStyleState(style);
      if (!DEMO_MODE) {
        await AsyncStorage.setItem('tabIndicatorStyle', style);
      }
    } catch (error) {
      console.log('Error saving tabIndicatorStyle:', error);
    }
  };

  // Determine the actual theme to use
  const actualTheme: ColorScheme = userTheme === 'system' ? (systemTheme || 'light') : userTheme;
  const baseColors = actualTheme === 'dark' ? darkColors : lightColors;
  const roleAccent = (role: 'driver' | 'passenger') => role === 'driver'
    ? (baseColors.roleDriver || baseColors.primary)
    : (baseColors.rolePassenger || baseColors.primary);
  const colors: ThemeColors = { ...baseColors };

  const value: ThemeContextType = {
    theme: actualTheme,
    colors,
    setTheme,
    userTheme,
    tabIndicatorStyle,
    setTabIndicatorStyle,
    roleAccent,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};