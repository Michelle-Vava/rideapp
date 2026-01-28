// app/chat/[id].tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/ui/AppHeader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { stickyFooterPaddingBottom } from '../../lib/ui';
import * as Haptics from 'expo-haptics';
import { MotiView } from 'moti';
import { Ionicons } from '@expo/vector-icons';

interface Message { id: string; from: 'me' | 'driver' | 'passenger'; text: string; at: string }

export default function ChatScreen() {
  const { id, to } = useLocalSearchParams<{ id: string; to?: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { rides, profile, role, chatMessagesByRide, addChatMessage } = useStore();
  const ride = useMemo(() => rides.find(r => r.id === id), [rides, id]);
  // Determine the other party for auto-replies: if driver initiated (has ?to= or role is driver), reply from 'passenger', otherwise 'driver'.
  const otherParty: 'driver' | 'passenger' = role === 'driver' || !!to ? 'passenger' : 'driver';
  const [messages, setMessages] = useState<Message[]>(() => chatMessagesByRide?.[id as any] || []);
  useEffect(() => {
    if (!(chatMessagesByRide?.[id as any]) && ride) {
      const seedText = otherParty === 'driver' ? 'Hi! Where should we meet?' : 'Hi! I saw your message.';
      const seed: Message = { id: `seed_${Date.now()}`, from: otherParty, text: seedText, at: new Date().toISOString() };
      // Store format expects 'me' | 'driver' for non-self party
      const storeSeed = seed.from === 'me' ? seed : { ...seed, from: 'driver' as const };
      addChatMessage(id as any, storeSeed as any);
      setMessages([seed]);
    }
  }, [id, ride]);
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);

  const send = async () => {
    if (!text.trim()) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const msg: Message = { id: `m_${Date.now()}`, from: 'me', text: text.trim(), at: new Date().toISOString() };
  setMessages(prev => [...prev, msg]);
  // Store type expects 'me' | 'driver'
  addChatMessage(id as any, { ...msg, from: 'me' as const } as any);
    setText('');
    // Simulate an auto-reply from the other side to feel alive in demo mode
    try {
      const delay = 800 + Math.floor(Math.random() * 1200);
      setTimeout(() => {
        const lower = msg.text.toLowerCase();
        // Persona-specific phrases
        const driverPhrases = {
          meetup: ['Let’s meet by the main entrance.', 'Meet me by the pickup zone.', 'I’m at the curb by the coffee shop.'],
          timing: ['I’ll arrive in about 5 minutes.', '2–3 minutes out.', 'Running a few minutes behind, sorry!'],
          ack: ['Got it!', 'Sounds good.', '👍 See you soon.', 'On my way.', 'Copy that.'],
          extras: ['I’m in a blue Civic.', 'License ends with 42.', 'Hazards on by the entrance.'],
        };
        const passengerPhrases = {
          meetup: ['I’m by the main entrance.', 'I’m at the pickup zone.', 'Standing near the coffee shop.'],
          timing: ['Be there in 2 minutes.', 'Walking over now.', 'One sec, crossing the street.'],
          ack: ['Got it!', 'Sounds good.', '👍 See you soon.', 'On my way.'],
          extras: ['I’m wearing a red jacket.', 'I have a black backpack.', 'I’m by the bench.'],
        };
        const lib = otherParty === 'driver' ? driverPhrases : passengerPhrases;
        const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
        const canned =
          /where|meet|pickup|pick-up|location|spot|entrance|curb/.test(lower) ? pick(lib.meetup) :
          /when|time|eta|arrive|mins|min|minute|delay|late/.test(lower) ? pick(lib.timing) :
          /price|cost|fare|pay|charge/.test(lower) ? (otherParty === 'driver' ? 'Price is as listed in the app.' : 'Okay, that works for me.') :
          /seat|seats|room|space/.test(lower) ? (otherParty === 'driver' ? 'I have 2 seats left.' : 'I only need one seat.') :
          /traffic|jam|slow|detour/.test(lower) ? (otherParty === 'driver' ? 'Traffic is a bit heavy, might be a couple minutes late.' : 'No worries, I can wait.') :
          /cancel|resched|later|tomorrow/.test(lower) ? (otherParty === 'driver' ? 'We can reschedule if needed.' : 'Can we do a bit later?') :
          /hi|hello|hey|yo\b/.test(lower) ? (otherParty === 'driver' ? 'Hey!' : 'Hi!') :
          /thanks|thank you|thx|ty|appreciate/.test(lower) ? (otherParty === 'driver' ? 'You’re welcome!' : 'Thanks!') :
          /ok|okay|k|cool|sounds good|sg|roger|copy/.test(lower) ? pick(lib.ack) :
          Math.random() < 0.4 ? pick(lib.extras) : pick(lib.ack);
        const reply: Message = { id: `auto_${Date.now()}`, from: otherParty, text: canned, at: new Date().toISOString() };
        setMessages(prev => [...prev, reply]);
        const storeReply = reply.from === 'me' ? reply : { ...reply, from: 'driver' as const };
        addChatMessage(id as any, storeReply as any);
      }, delay);
    } catch {}
  };

  const [showIntro, setShowIntro] = useState(true);
  useEffect(() => {
    const t1 = setTimeout(() => setShowIntro(false), 1600);
    return () => { clearTimeout(t1); };
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={ride ? `Chat: ${ride.origin} → ${ride.destination}` : 'Chat'} onBack={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.select({ ios: 'padding', android: undefined })}>
        {showIntro ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <MotiView from={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'timing', duration: 500 }}>
              <View style={{ alignItems: 'center' }}>
                <Ionicons name="chatbubble-ellipses" size={48} color={colors.primary} />
                <Text style={{ color: colors.textSecondary, marginTop: 12, fontWeight: '600' }}>Connecting…</Text>
              </View>
            </MotiView>
          </View>
        ) : (
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.from === 'me' ? { alignSelf: 'flex-end', backgroundColor: colors.primary } : { alignSelf: 'flex-start', backgroundColor: colors.surface } ]}>
              <Text style={{ color: item.from === 'me' ? '#fff' : colors.text }}>{item.text}</Text>
            </View>
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: stickyFooterPaddingBottom(insets, 86) }}
        />)}
        <View
          style={{
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: insets.bottom + 8,
            backgroundColor: '#F3F4F6',
            borderRadius: 25,
            paddingHorizontal: 10,
            paddingVertical: Platform.OS === 'ios' ? 8 : 6,
            flexDirection: 'row',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 6,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
          }}
        >
          <TextInput
            ref={inputRef}
            value={text}
            onChangeText={setText}
            placeholder="Type a message"
            placeholderTextColor={colors.textSecondary}
            style={{ flex: 1, color: colors.text, fontSize: 15, paddingVertical: Platform.OS === 'ios' ? 10 : 6, paddingHorizontal: 10 }}
          />
          <Pressable onPress={send} style={{ backgroundColor: colors.primary, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, marginLeft: 8 }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, marginVertical: 6, maxWidth: '80%' },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#0000000D', marginRight: 10 },
  sendBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
});
