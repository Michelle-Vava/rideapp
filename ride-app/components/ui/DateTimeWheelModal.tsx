import React, { useMemo, useState } from 'react';
import { Modal, View, Text, Pressable, ScrollView } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export type DateTimeWheelModalProps = {
  visible: boolean;
  onClose: () => void;
  onPick: (d: Date) => void;
};

// Lightweight wheel-like modal using chip lists (no external deps)
export function DateTimeWheelModal({ visible, onClose, onPick }: DateTimeWheelModalProps) {
  const { colors } = useTheme();
  const days = useMemo(() => {
    const arr: { label: string; date: Date }[] = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
      arr.push({ label, date: d });
    }
    return arr;
  }, []);

  const times = useMemo(() => {
    const ts: string[] = [];
    for (let h = 6; h <= 22; h++) {
      for (const m of [0, 30]) {
        const d = new Date();
        d.setHours(h, m, 0, 0);
        ts.push(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    }
    return ts;
  }, []);

  const [dayIdx, setDayIdx] = useState(0);
  const [timeIdx, setTimeIdx] = useState(4); // ~8:00

  const handleConfirm = () => {
    const base = new Date(days[dayIdx].date);
    const [hh, mm] = times[timeIdx].replace(/[^0-9:APM]/g, '').split(/:|\s/);
    // Create at selected time in local time
    const parsed = new Date(base);
    try {
      // Handle 12-hour time (e.g., 08:30 AM)
      const time = times[timeIdx];
      const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (match) {
        let hour = parseInt(match[1], 10);
        const minute = parseInt(match[2], 10);
        const isPM = match[3].toUpperCase() === 'PM';
        if (hour === 12) hour = isPM ? 12 : 0; else if (isPM) hour += 12;
        parsed.setHours(hour, minute, 0, 0);
      }
    } catch {}
    onPick(parsed);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: colors.background, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Pressable onPress={onClose} hitSlop={8}><Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Cancel</Text></Pressable>
            <Text style={{ fontWeight: '800', color: colors.text }}>Pick date & time</Text>
            <Pressable onPress={handleConfirm} hitSlop={8}><Text style={{ color: colors.primary, fontWeight: '800' }}>Done</Text></Pressable>
          </View>

          <Text style={{ fontWeight: '700', color: colors.text, marginBottom: 8 }}>Day</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
            {days.map((d, i) => {
              const active = i === dayIdx;
              return (
                <Pressable key={i} onPress={() => setDayIdx(i)}
                  style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: active ? colors.primary : colors.surface, borderWidth: 1, borderColor: active ? colors.primary : colors.border }}>
                  <Text style={{ color: active ? '#fff' : colors.text, fontWeight: '700' }}>{d.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={{ fontWeight: '700', color: colors.text, marginVertical: 8 }}>Time</Text>
          <ScrollView style={{ maxHeight: 220 }} contentContainerStyle={{ paddingVertical: 6 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {times.map((t, i) => {
                const active = i === timeIdx;
                return (
                  <Pressable key={i} onPress={() => setTimeIdx(i)}
                    style={{ paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: active ? colors.primary : colors.surface, borderWidth: 1, borderColor: active ? colors.primary : colors.border }}>
                    <Text style={{ color: active ? '#fff' : colors.text, fontWeight: '700' }}>{t}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
