import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { useTheme } from '../../hooks/useTheme';
import { useStore } from '../../store';

export type WhatsNewItem = {
  title: string;
  body?: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

const DEFAULT_ITEMS: WhatsNewItem[] = [
  { title: 'Sticky filters on Trips', body: 'Tabs + chips now stay pinned while you scroll.', icon: 'albums' },
  { title: 'Notifications screen', body: 'Find all your ride updates in one place.', icon: 'notifications' },
  { title: 'Better map previews', body: 'Static snapshots load fast with graceful fallback.', icon: 'map' },
];

export function WhatsNew({ items = DEFAULT_ITEMS }: { items?: WhatsNewItem[] }) {
  const { colors, isDark } = useTheme();
  const dismiss = useStore((s) => s.dismissWhatsNew);

  return (
    <Card
      style={{
        marginTop: 12,
        borderWidth: 1,
        borderColor: isDark ? colors.borderDark : colors.borderLight,
        backgroundColor: isDark ? colors.surfaceDark : colors.surfaceLight,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <Ionicons name="sparkles" size={18} color={colors.primary} />
        <Text style={{ marginLeft: 8, fontSize: 16, fontWeight: '700', color: isDark ? colors.textPriDark : colors.textPriLight }}>
          What’s new
        </Text>
        <View style={{ flex: 1 }} />
        <Pressable onPress={dismiss} accessibilityRole="button" accessibilityLabel="Dismiss what's new">
          <Ionicons name="close" size={18} color={isDark ? colors.textSecDark : colors.textSecLight} />
        </Pressable>
      </View>

      <View style={{ gap: 10 }}>
        {items.map((it, idx) => (
          <View key={idx} style={{ flexDirection: 'row', alignItems: 'center' }}>
            {it.icon ? (
              <Ionicons name={it.icon} size={16} color={colors.primary} />
            ) : (
              <Ionicons name="ellipse" size={6} color={colors.primary} />
            )}
            <Text style={{ marginLeft: 10, fontWeight: '600', color: isDark ? colors.textPriDark : colors.textPriLight }}>
              {it.title}
            </Text>
          </View>
        ))}
      </View>

      <Text style={{ marginTop: 10, fontSize: 12, color: isDark ? colors.textSecDark : colors.textSecLight }}>
        Tip: You can find more details in the Release Notes later.
      </Text>
    </Card>
  );
}
