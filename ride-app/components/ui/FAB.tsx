import { Pressable, Text, ViewStyle } from "react-native";
import { colors, radius, shadow } from "../../lib/theme";

export function FAB({ 
  label = "+", 
  onPress, 
  style 
}: { 
  label?: string; 
  onPress?: () => void; 
  style?: ViewStyle 
}) {
  return (
    <Pressable 
      onPress={onPress} 
      style={({ pressed }) => [
        {
          position: "absolute", 
          alignItems: "center", 
          justifyContent: "center",
          bottom: 90, 
          alignSelf: "center", 
          width: 60, 
          height: 60, 
          borderRadius: radius.pill,
          backgroundColor: colors.primary, 
          transform: [{ scale: pressed ? 0.97 : 1 }], 
          ...shadow.light
        }, 
        style
      ]}
    >
      <Text style={{ color: "#fff", fontWeight: "700", fontSize: 22 }}>{label}</Text>
    </Pressable>
  );
}