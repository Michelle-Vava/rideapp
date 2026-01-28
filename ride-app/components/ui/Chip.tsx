import { Pressable, Text, PressableStateCallbackType } from "react-native";
import { radius } from "../../lib/theme";
import { useTheme } from "../../hooks/useTheme";

export function Chip({ 
  label, 
  active = false, 
  onPress,
  variant = 'chip'
}: {
  label: string; 
  active?: boolean; 
  onPress?: () => void;
  variant?: 'chip' | 'button';
}) {
  const { colors, isDark } = useTheme();
  return (
    <Pressable 
      onPress={onPress}
      accessibilityRole="button" 
      style={({ pressed }: PressableStateCallbackType) => ({
        paddingHorizontal: variant === 'button' ? 16 : 14,
        paddingVertical: variant === 'button' ? 10 : 8,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
        backgroundColor: active
          ? (isDark ? '#0B253A' : '#EFF6FF')
          : (variant === 'button' ? (isDark ? '#111827' : '#F3F4F6') : colors.surface),
        shadowColor: variant === 'button' ? '#000' : 'transparent',
        shadowOpacity: variant === 'button' ? 0.06 : 0,
        shadowRadius: variant === 'button' ? 6 : 0,
        shadowOffset: variant === 'button' ? { width: 0, height: 2 } : { width: 0, height: 0 },
        elevation: variant === 'button' ? 3 : 0,
        transform: [{ scale: pressed ? 0.98 : 1 }]
      })}
    >
      <Text style={{ 
        color: active ? colors.primary : colors.textSecondary, 
        fontWeight: active ? "700" : "600" 
      }}>
        {label}
      </Text>
    </Pressable>
  );
}