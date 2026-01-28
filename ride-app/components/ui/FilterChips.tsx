import { ScrollView, View, Text, Pressable } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { MotiView } from 'moti';

export function FilterChips({ 
  options, 
  active, 
  onToggle 
}: {
  options: { id: string; label: string; icon?: keyof typeof Ionicons.glyphMap }[];
  active: Set<string>;
  onToggle: (id: string) => void;
}) {
  const { colors } = useTheme();

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      style={{ marginTop: 0 }}
    >
      {options.map((option, index) => {
        const isActive = active.has(option.id);
        return (
          <MotiView
            key={option.id}
            from={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              type: 'spring', 
              damping: 15, 
              stiffness: 150, 
              delay: index * 50 
            }}
          >
            <Pressable
              onPress={() => onToggle(option.id)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: 20,
                borderWidth: 1.5,
                backgroundColor: isActive ? colors.primary : 'transparent',
                borderColor: isActive ? colors.primary : colors.border,
                gap: 6,
                shadowColor: isActive ? colors.primary : 'transparent',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isActive ? 0.2 : 0,
                shadowRadius: 4,
                elevation: isActive ? 4 : 0,
              }}
            >
              {option.icon && (
                <Ionicons 
                  name={option.icon} 
                  size={16} 
                  color={isActive ? '#FFFFFF' : colors.primary} 
                />
              )}
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: isActive ? '#FFFFFF' : colors.text,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          </MotiView>
        );
      })}
    </ScrollView>
  );
}