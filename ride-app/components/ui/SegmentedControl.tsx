import { View, Pressable, Text } from "react-native";
import { radius } from "../../lib/theme";
import { useTheme } from "../../hooks/useTheme";
import React from "react";
import { MotiView } from "moti";

type SegmentedOption = string | { label: string; value?: string; key?: string };

export function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: SegmentedOption[];
  value: string;
  onChange: (v: string) => void;
}) {
  const { colors, isDark } = useTheme();
  const [containerWidth, setContainerWidth] = React.useState(0);
  const [pressingIndex, setPressingIndex] = React.useState<number | null>(null);
  const GAP = 8;
  const count = options.length;
  const segWidth = count > 0 ? (containerWidth - GAP * (count - 1)) / count : 0;
  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => (typeof opt === "string" ? opt : opt.value ?? opt.key ?? opt.label) === value)
  );

  return (
    <View
      style={{ position: "relative" }}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {/* Track */}
      <View
        style={{
          flexDirection: "row",
          gap: GAP,
          backgroundColor: isDark ? "#111827" : "#ffffff",
          borderRadius: radius.pill,
          padding: 4,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        {/* Underline accent for active tab (lighter visual than a filled thumb) */}
        {containerWidth > 0 && (
          <MotiView
            from={{ translateX: 0, width: 0, opacity: 0 }}
            animate={{ translateX: activeIndex * (segWidth + GAP), width: segWidth, opacity: 1 }}
            transition={{ type: "timing", duration: 250 }}
            style={{
              position: "absolute",
              bottom: -2,
              left: 4,
              height: 3,
              borderBottomLeftRadius: radius.pill,
              borderBottomRightRadius: radius.pill,
              backgroundColor: colors.primary,
              opacity: 0.7,
            }}
          />
        )}

        {options.map((opt, i) => {
        const optLabel = typeof opt === "string" ? opt : opt.label;
        const optValue =
          typeof opt === "string" ? opt : opt.value ?? opt.key ?? opt.label;
        const active = optValue === value;
        return (
          <Pressable
            key={optValue}
              onPress={() => onChange(optValue)}
              onPressIn={() => setPressingIndex(i)}
              onPressOut={() => setPressingIndex(null)}
            style={{
              flex: 1,
                paddingVertical: 10,
                borderRadius: radius.pill,
                alignItems: "center",
                backgroundColor: active ? (colors.primary + '12') : 'transparent',
                borderWidth: active ? 1 : 0,
                borderColor: active ? colors.primary : 'transparent',
            }}
          >
            <Text
              style={{
                  color: active ? colors.primary : colors.textSecondary,
                  fontWeight: active ? "800" : "600",
              }}
            >
              {optLabel}
            </Text>
          </Pressable>
        );
      })}
      </View>
    </View>
  );
}