export const colors = {
  primary: "#2563EB", 
  primary2: "#1D4ED8",
  bgLightFrom: "#FFFFFF", 
  bgLightTo: "#F3F4F6",
  bgDarkFrom: "#0F172A",  
  bgDarkTo: "#1E293B",
  surfaceLight:"#FFFFFF", 
  surfaceDark:"#111827",
  textPriLight:"#0F172A", 
  textSecLight:"#475569",
  textPriDark: "#F9FAFB", 
  textSecDark:"#CBD5E1",
  borderLight:"#E2E8F0",  
  borderDark:"#334155",
  success: "#22C55E",  
  danger:"#EF4444", 
  warn:"#F59E0B",
  info: "#06B6D4",
};

export const radius = { 
  xs: 8, 
  sm: 10, 
  md: 14, 
  lg: 20, 
  xl: 24, 
  pill: 999 
};

export const spacing = (n: number) => n * 8;

export const type = {
  h1: { fontSize: 24, lineHeight: 26, fontWeight: "600" as const },
  h2: { fontSize: 20, lineHeight: 24, fontWeight: "600" as const },
  body: { fontSize: 16, lineHeight: 22, fontWeight: "400" as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "500" as const },
};

export const shadow = {
  light: { 
    shadowColor: "#000", 
    shadowOpacity: 0.06, 
    shadowRadius: 12, 
    shadowOffset: { width: 0, height: 6 }, 
    elevation: 2 
  },
  dark: { 
    shadowColor: "#000", 
    shadowOpacity: 0.25, 
    shadowRadius: 18, 
    shadowOffset: { width: 0, height: 10 }, 
    elevation: 4 
  }
};

export const border = { 
  light: { borderWidth: 1, borderColor: colors.borderLight }, 
  dark: { borderWidth: 1, borderColor: colors.borderDark } 
};

export const themeVars = {
  dockHeight: 72,
  pressScale: 0.97,
};