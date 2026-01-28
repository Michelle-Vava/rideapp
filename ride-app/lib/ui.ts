import { PressableProps, TextStyle, ViewStyle } from "react-native";
import type { EdgeInsets } from 'react-native-safe-area-context';

export const row = (gap = 8, center = false): ViewStyle => ({ 
  flexDirection: "row", 
  alignItems: center ? "center" : "stretch", 
  gap 
});

export const center = { 
  alignItems: "center", 
  justifyContent: "center" 
} as ViewStyle;

export const pressableFeedback: PressableProps["style"] = ({ pressed }) => ({
  transform: [{ scale: pressed ? 0.98 : 1 }],
  opacity: pressed ? 0.98 : 1,
});

// ------------------------
// Global iOS-aligned tokens
// ------------------------
export const GRID_MARGIN = 16; // universal horizontal margin
export const RHYTHM = 8; // 8pt vertical rhythm
export const SECTION_TOP_SPACING = 24; // before new sections
export const MIN_TAP_SIZE = 44; // iOS HIG touch area

// Shared UI constants
export const CUSTOM_TABBAR_HEIGHT = 64; // Slimmer tab bar height with adequate touch targets
export const CARD_RADIUS = 16; // consistent card corner
export const CARD_PADDING = 16;
export const SECTION_SPACING = 12;

// Typography scale (Apple-like hierarchy)
export const Typography: Record<string, TextStyle> = {
  title22: { fontSize: 22, lineHeight: 26, fontWeight: "600" },
  title20: { fontSize: 20, lineHeight: 24, fontWeight: "600" },
  subhead16: { fontSize: 16, lineHeight: 20, fontWeight: "500" },
  body14: { fontSize: 14, lineHeight: 18, fontWeight: "400" },
  caption12: { fontSize: 12, lineHeight: 16, fontWeight: "500" },
};

// Brand gradients per role
export const PASSENGER_GRADIENT = ["#316BFF", "#6CA8FF"] as const;
export const DRIVER_GRADIENT = ["#FFB703", "#FFD46E"] as const;
export type UserRole = 'passenger' | 'driver';
export const roleAccent = (role: UserRole) => (role === 'driver' ? DRIVER_GRADIENT[0] : PASSENGER_GRADIENT[0]);
export const roleGradient = (role: UserRole) => (role === 'driver' ? DRIVER_GRADIENT : PASSENGER_GRADIENT);

export type SeatState = 'available' | 'full' | 'past';
export function getSeatState(dateISO: string, seatsLeft: number, status?: string): SeatState {
  const now = new Date();
  const d = new Date(dateISO);
  if (status === 'completed' || status === 'cancelled' || d < now) return 'past';
  if (seatsLeft <= 0) return 'full';
  return 'available';
}

// ------------------------
// Safe-area/tab bar helpers
// ------------------------

/**
 * Returns paddingBottom for scroll/list content so the last item clears the custom tab bar.
 * extra adds a little breathing room above the bar (default 16).
 */
export function bottomContentPadding(insets: Partial<EdgeInsets> | undefined, extra = 16): number {
  return CUSTOM_TABBAR_HEIGHT + (insets?.bottom || 0) + (extra || 0);
}

/**
 * Returns scrollIndicatorInsets with a bottom that matches the tab bar clearance.
 */
export function bottomScrollIndicators(insets: Partial<EdgeInsets> | undefined): { bottom: number } {
  return { bottom: CUSTOM_TABBAR_HEIGHT + (insets?.bottom || 0) };
}

/**
 * Spacer height to place at the bottom of map pages so controls don't sit under the tab bar.
 */
export function mapSpacerHeight(insets: Partial<EdgeInsets> | undefined, extra = 16): number {
  return CUSTOM_TABBAR_HEIGHT + (insets?.bottom || 0) + (extra || 0);
}

/**
 * Padding-bottom for sticky footers that should hug above the home indicator.
 */
export function stickyFooterPaddingBottom(insets: Partial<EdgeInsets> | undefined, extra = 16): number {
  // Ensure sticky footers clear the custom tab bar plus home indicator
  return CUSTOM_TABBAR_HEIGHT + (insets?.bottom || 0) + (extra || 0);
}

/**
 * Bottom offset for floating FABs or labels to clear the custom tab bar.
 */
export function fabBottomOffset(insets: Partial<EdgeInsets> | undefined, extra = 12): number {
  return CUSTOM_TABBAR_HEIGHT + (insets?.bottom || 0) + (extra || 0);
}

// ------------------------
// Cross-platform shadow helper
// ------------------------
export function shadow(style: 'soft' | 'medium' = 'soft'): ViewStyle {
  const ios: ViewStyle = style === 'soft'
    ? { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 4 } }
    : { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } };
  const android: ViewStyle = style === 'soft' ? { elevation: 4 } : { elevation: 8 };
  return { ...ios, ...android } as ViewStyle;
}