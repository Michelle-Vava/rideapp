import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useStore } from '../../store';
import { MotiView, AnimatePresence } from 'moti';
import * as Haptics from 'expo-haptics';

type Props = {
  title: string;
  showRoleToggle?: boolean;
  onBack?: () => void;
  rightAccessory?: React.ReactNode;
};

export function AppHeader({ title, showRoleToggle = true, onBack, rightAccessory }: Props) {
  const { colors, isDark } = useTheme();
  const role = useStore(s => s.role);
  const setRole = useStore(s => s.setRole);
  const notifications = useStore(s => s.notifications);
  const unread = notifications.filter(n => !n.read).length;

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background }}>
      <View style={[styles.container, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <View style={styles.left}>
          {onBack ? (
            <Pressable onPress={onBack} accessibilityRole="button" style={styles.backBtn}>
              <Ionicons name="chevron-back" size={22} color={colors.text} />
            </Pressable>
          ) : (
            <Text style={[styles.brand, { color: colors.text }]}>RideSplit</Text>
          )}
        </View>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{title}</Text>
        <View style={styles.right}>
          {!!rightAccessory && rightAccessory}
          {unread > 0 && !rightAccessory && (
            <Pressable
              onPress={() => { router.push('/notifications'); }}
              accessibilityRole="button"
              accessibilityLabel={`${unread} unread notification${unread === 1 ? '' : 's'}`}
              style={{ marginRight: 8, padding: 6 }}
            >
              <View style={{ position: 'relative' }}>
                <Ionicons name="notifications-outline" size={20} color={colors.text} />
                <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{unread > 9 ? '9+' : unread}</Text>
                </View>
              </View>
            </Pressable>
          )}
          {showRoleToggle && (
            <View style={[styles.segmentWrap, { borderColor: colors.border, backgroundColor: isDark ? '#1F2937' : '#ffffff' }]}>                
              <AnimatePresence initial={false}>
                <MotiView
                  key={role}
                  from={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ type: 'timing', duration: 180 }}
                  style={[StyleSheet.absoluteFillObject, { 
                    padding: 2,
                  }]}
                >
                  <MotiView
                    from={{ translateX: role === 'driver' ? -40 : 40 }}
                    animate={{ translateX: 0 }}
                    transition={{ type: 'spring', damping: 18, stiffness: 180 }}
                    style={{ flex: 1 }}
                  />
                </MotiView>
              </AnimatePresence>
              {(['passenger','driver'] as const).map(v => {
                const active = role === v;
                return (
                  <Pressable
                    key={v}
                    onPress={async () => { try { await Haptics.selectionAsync(); } catch {} setRole(v); }}
                    style={({ pressed }) => ([
                      styles.segmentBtn,
                      {
                        backgroundColor: active ? (colors.primary + '18') : 'transparent',
                        transform: [{ scale: pressed ? 0.96 : 1 }],
                      }
                    ])}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={v === 'driver' ? 'Driver' : 'Passenger'}
                  >
                    <Ionicons name={v === 'driver' ? 'car-sport' : 'person'} size={14} color={active ? colors.primary : colors.textSecondary} />
                    <Text style={{ color: active ? colors.primary : colors.textSecondary, fontWeight: '700', marginLeft: 6 }}>
                      {v === 'driver' ? 'Driver' : 'Passenger'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    paddingTop: Platform.select({ ios: 8, android: 8, default: 8 }),
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  left: { width: 100, height: 32, justifyContent: 'center' },
  right: { width: 140, alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '800' },
  brand: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  backBtn: { padding: 8, marginLeft: -8 },
  segmentWrap: { flexDirection: 'row', borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 3 },
  segmentBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12 },
});
