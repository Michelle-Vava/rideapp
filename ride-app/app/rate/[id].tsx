// app/rate/[id].tsx
import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/ui/AppHeader';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

export default function RateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { rides, setRating, ratingsByRide } = useStore();
  const ride = useMemo(() => rides.find(r => r.id === id), [rides, id]);
  const existing = ratingsByRide?.[id as any];
  const [stars, setStars] = useState(existing?.stars ?? 5);
  const [note, setNote] = useState(existing?.comment ?? '');

  const submit = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setRating(id as any, stars, note.trim() || undefined);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={ride ? `Rate: ${ride.origin} → ${ride.destination}` : 'Rate ride'} onBack={() => router.back()} />
      <View style={{ padding: 16 }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16, marginBottom: 8 }}>How was your ride?</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {[1,2,3,4,5].map(s => {
            const active = s <= stars;
            return (
              <Pressable key={s} onPress={() => setStars(s)}>
                <Ionicons name={active ? 'star' : 'star-outline'} size={28} color={active ? '#fbbf24' : colors.textSecondary} />
              </Pressable>
            );
          })}
        </View>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Optional feedback for the driver"
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          multiline
          numberOfLines={4}
        />
        <Pressable onPress={submit} style={[styles.submit, { backgroundColor: colors.primary }]}>
          <Text style={{ color: '#fff', fontWeight: '800' }}>Submit rating</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 12, minHeight: 100, marginTop: 8 },
  submit: { marginTop: 16, borderRadius: 12, alignItems: 'center', paddingVertical: 12 },
});
