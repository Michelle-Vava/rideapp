// components/wizard/steps/ScheduleStep.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../ui/Card';
import { useTheme } from '../../../hooks/useTheme';
import { Chip } from '../../ui/Chip';

interface ScheduleStepProps {
  // Selected values in ISO date (YYYY-MM-DD) and 24h time (HH:mm)
  date?: string;
  time?: string;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
  // Optional: open a full date/time picker modal
  onOpenPicker?: () => void;
}

export default function ScheduleStep({
  date,
  time,
  onDateChange,
  onTimeChange,
  onOpenPicker,
}: ScheduleStepProps) {
  const { colors, isDark } = useTheme();

  // Helpers for generating quick picks
  const addMinutes = (d: Date, mins: number) => {
    const nd = new Date(d);
    nd.setMinutes(d.getMinutes() + mins);
    return nd;
  };
  const addDays = (d: Date, days: number) => {
    const nd = new Date(d);
    nd.setDate(d.getDate() + days);
    return nd;
  };
  const setHour = (d: Date, hour: number) => {
    const nd = new Date(d);
    nd.setHours(hour, 0, 0, 0);
    return nd;
  };
  const fmtDateIso = (d: Date) => d.toISOString().split('T')[0];
  const fmtTime24 = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const fmtDateTimeChip = (d: Date) => {
    const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const timeStr = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    return `${dateStr} • ${timeStr}`;
  };
  const quickPicks = () => {
    const now = new Date();
    return [
      addMinutes(now, 15),
      addMinutes(now, 30),
      setHour(now, Math.max(18, now.getHours() >= 18 ? now.getHours() : 18)), // Tonight
      setHour(addDays(now, 1), 8), // Tomorrow 8am
    ];
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        When are you traveling?
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Choose your departure date and time
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Quick picks */}
        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, { color: colors.text }]}
          >
            Quick picks
          </Text>
          <View style={styles.chipsWrap}>
            {quickPicks().map((d, i) => (
              <Chip
                key={`qp-${i}`}
                label={fmtDateTimeChip(d)}
                active={
                  !!date &&
                  !!time &&
                  (() => {
                    const sel = new Date(`${date}T${time}`);
                    return Math.abs(sel.getTime() - d.getTime()) < 60 * 1000;
                  })()
                }
                onPress={() => {
                  onDateChange(fmtDateIso(d));
                  onTimeChange(fmtTime24(d));
                }}
              />
            ))}
            <Chip
              label={
                date && time
                  ? `📅 ${fmtDateTimeChip(new Date(`${date}T${time}`))}`
                  : 'Pick date/time'
              }
              onPress={onOpenPicker}
            />
          </View>
        </View>

        {/* Selected Summary */}
        {date && time && (
          <View style={styles.section}>
            <Card style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
              <View style={styles.summaryContent}>
                <Ionicons name="calendar" size={20} color={colors.primary} />
                <View style={styles.summaryText}>
                  <Text style={[styles.summaryTitle, { color: colors.text }]}>
                    Departure Scheduled
                  </Text>
                  <Text style={[styles.summarySubtitle, { color: colors.textSecondary }]}>
                    {new Date(`${date}T${time}`).toLocaleString(undefined, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    lineHeight: 22,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  summaryCard: {
    padding: 16,
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryText: {
    marginLeft: 12,
    flex: 1,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  summarySubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
});