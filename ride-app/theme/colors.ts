// theme/colors.ts
export const colors = {
  primary: "#2563EB",
  primary2: "#1D4ED8",
  bgLightFrom: "#FFFFFF",
  bgLightTo: "#F3F4F6",
  bgDarkFrom: "#0F172A",
  bgDarkTo: "#1E293B",
  surfaceLight: "#FFFFFF",
  surfaceDark: "#1E293B",
  textPriLight: "#0F172A",
  textSecLight: "#475569",
  textPriDark: "#F9FAFB",
  textSecDark: "#CBD5E1",
  borderLight: "#E2E8F0",
  borderDark: "#334155",
  success: "#22C55E",
  danger: "#EF4444",
  warning: "#F59E0B",
  info: "#06B6D4",
};

// Typography
export const typography = {
  h1: { fontSize: 24, lineHeight: 26, fontWeight: '600' as const },
  h2: { fontSize: 20, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
};

// Spacing
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

// Shadows
export const shadows = {
  light: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  dark: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 12,
  },
};