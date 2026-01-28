import { useTheme as useThemeContext } from '../theme/ThemeProvider';

// Extended colors to maintain backward compatibility across the app
type ExtendedThemeColors = {
  background: string;
  surface: string;
  primary: string;
  secondary?: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  info: string;
  // Legacy aliases expected by older components
  danger: string;
  surfaceLight: string;
  surfaceDark: string;
  textPriLight: string;
  textPriDark: string;
  textSecLight: string;
  textSecDark: string;
  borderLight: string;
  borderDark: string;
  bgLightFrom: string;
  bgDarkFrom: string;
};

export function useTheme() {
  // Pull canonical theme from ThemeProvider context
  const { theme, colors, setTheme, userTheme, tabIndicatorStyle, setTabIndicatorStyle } = useThemeContext();
  const isDark = theme === 'dark';

  // Map provider colors + add legacy fields
  const extended: ExtendedThemeColors = {
    background: colors.background,
    surface: colors.surface,
    primary: colors.primary,
    secondary: (colors as any).secondary ?? (isDark ? '#9CA3AF' : '#6B7280'),
    text: colors.text,
    textSecondary: colors.textSecondary,
    border: colors.border,
    error: colors.error,
    success: colors.success,
    warning: colors.warning,
    info: (colors as any).info ?? '#06B6D4',
    // Legacy aliases
    danger: (colors as any).danger ?? colors.error,
    surfaceLight: isDark ? '#1F2937' : '#FFFFFF',
    surfaceDark: '#1F2937',
    textPriLight: '#111827',
    textPriDark: '#F9FAFB',
    textSecLight: '#6B7280',
    textSecDark: '#9CA3AF',
    borderLight: '#E5E7EB',
    borderDark: '#374151',
    bgLightFrom: '#F9FAFB',
    bgDarkFrom: '#111827',
  };

  return {
    colors: extended,
    isDark,
    theme,
    userTheme,
    setTheme,
    tabIndicatorStyle,
    setTabIndicatorStyle,
  } as const;
}