import { View, ViewProps } from "react-native";
import { colors as base, radius, shadow, border } from "../../lib/theme";
import { useTheme } from "../../hooks/useTheme";

export function Card({ style, ...rest }: ViewProps) {
  // Use app theme rather than device color scheme to ensure consistency
  const { isDark } = useTheme();
  const bg = isDark ? base.surfaceDark : base.surfaceLight;
  const b = isDark ? border.dark : border.light;
  const sh = isDark ? shadow.dark : shadow.light;
  return (
    <View
      style={[
        {
          backgroundColor: bg,
          borderRadius: radius.lg,
          paddingVertical: 16,
          paddingHorizontal: 16,
          // normalize: lighter shadow and consistent border
          ...b,
          shadowColor: sh.shadowColor,
          shadowOpacity: isDark ? 0.2 : 0.08,
          shadowRadius: isDark ? 12 : 8,
          shadowOffset: { width: 0, height: isDark ? 8 : 4 },
          elevation: isDark ? 3 : 2,
        },
        style,
      ]}
      {...rest}
    />
  );
}