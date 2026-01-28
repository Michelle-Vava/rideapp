import { View, TextInput } from "react-native";
import { colors, radius } from "../../lib/theme";

export function SearchBar({ 
  value, 
  onChange, 
  onSubmit,
  placeholder = "Where to?" 
}: {
  value: string; 
  onChange: (t: string) => void; 
  onSubmit?: () => void;
  placeholder?: string;
}) {
  return (
    <View style={{ 
      height: 48, 
      borderRadius: radius.pill, 
      borderWidth: 1, 
      borderColor: colors.borderLight, 
      backgroundColor: "#fff", 
      paddingHorizontal: 16, 
      justifyContent: "center" 
    }}>
      <TextInput 
        value={value} 
        onChangeText={onChange} 
        onSubmitEditing={onSubmit}
        placeholder={placeholder} 
        placeholderTextColor={colors.textSecLight} 
        style={{ fontSize: 16 }}
        returnKeyType="search"
        accessibilityLabel="Search rides"
        accessibilityHint="Enter your destination to search for rides"
      />
    </View>
  );
}