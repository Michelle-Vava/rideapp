import { Pressable, Text, ViewStyle, PressableStateCallbackType } from "react-native";
import { colors as staticColors, radius } from "../../lib/theme";
import { useTheme } from "../../hooks/useTheme";
import { pressableFeedback } from "../../lib/ui";

type Variant = "primary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md";

export function Button({
  label, 
  onPress, 
  disabled, 
  variant = "primary", 
  style,
  textColor,
  size = "md",
  accessibilityLabel,
}: { 
  label: string; 
  onPress?: () => void; 
  disabled?: boolean; 
  variant?: Variant; 
  style?: ViewStyle;
  textColor?: string;
  size?: Size;
  accessibilityLabel?: string;
}) {
  const { colors, theme } = useTheme();
  const base: ViewStyle = { 
    paddingVertical: size === "sm" ? 8 : 14, 
    paddingHorizontal: size === "sm" ? 10 : 14,
    borderRadius: radius.md, 
    alignItems: "center" 
  };
  
  const variants: Record<Variant, ViewStyle> = {
    primary: { backgroundColor: disabled ? (theme === 'dark' ? '#4B5563' : '#9DB5F6') : colors.primary },
    outline: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    ghost: { backgroundColor: "transparent" },
    danger: { backgroundColor: staticColors.danger },
  };
  
  return (
    <Pressable 
      onPress={onPress} 
      disabled={disabled} 
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }: PressableStateCallbackType) => [
        base, 
        variants[variant], 
        {
          transform: [{ scale: pressed ? 0.98 : 1 }],
          opacity: pressed ? 0.98 : 1,
        },
        style
      ]}
    >
      <Text style={{ 
        color: textColor ?? ((variant === "outline" || variant === "ghost") ? colors.text : "#fff"), 
        fontWeight: "600" 
      }}>
        {label}
      </Text>
    </Pressable>
  );
}