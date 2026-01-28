import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { AppHeader } from '../../components/ui/AppHeader';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useToastStore } from '../../lib/smartToast';
import { bottomContentPadding } from '../../lib/ui';

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const profile = useStore(s => s.profile);
  const updateProfile = useStore(s => s.updateProfile);
  const role = useStore(s => s.role);
  const setRole = useStore(s => s.setRole);
  const { showToast } = useToastStore();

  const [name, setName] = useState(profile.name || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [roleLocal, setRoleLocal] = useState(role);
  // Role-specific fields
  const [vehicleMake, setVehicleMake] = useState((profile as any).vehicleMake || '');
  const [vehicleModel, setVehicleModel] = useState((profile as any).vehicleModel || '');
  const [vehicleColor, setVehicleColor] = useState((profile as any).vehicleColor || '');
  const [prefersMusic, setPrefersMusic] = useState(((profile as any).prefersMusic ?? true) as boolean);

  useEffect(() => {
    setName(profile.name || '');
    setBio(profile.bio || '');
    setPhone(profile.phone || '');
    setRoleLocal(role);
    setVehicleMake((profile as any).vehicleMake || '');
    setVehicleModel((profile as any).vehicleModel || '');
    setVehicleColor((profile as any).vehicleColor || '');
    setPrefersMusic(((profile as any).prefersMusic ?? true) as boolean);
  }, [profile.name, profile.bio, profile.phone, role]);

  const save = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      showToast({ type: 'error', title: 'Name required', message: 'Please enter your name.' });
      return;
    }
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
    const updates: any = { name: trimmedName, bio: bio.trim(), phone: phone.trim() };
    if (roleLocal === 'driver') {
      updates.vehicleMake = vehicleMake.trim();
      updates.vehicleModel = vehicleModel.trim();
      updates.vehicleColor = vehicleColor.trim();
    } else {
      updates.prefersMusic = !!prefersMusic;
    }
    updateProfile(updates);
    if (roleLocal !== role) setRole(roleLocal);
    const msg = roleLocal === 'driver' ? 'Profile updated — your vehicle details are saved.' : 'Profile updated — your preferences are saved.';
    showToast({ type: 'success', title: 'Saved', message: msg });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Edit Profile" onBack={() => router.back()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={{ padding: 16, paddingBottom: bottomContentPadding(insets) }}>
          <View style={{ gap: 10 }}>
            <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.textSecondary}
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? '#111827' : '#fff' }]}
            />

            <Text style={{ color: colors.textSecondary, fontWeight: '700', marginTop: 8 }}>Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="A short bio..."
              placeholderTextColor={colors.textSecondary}
              multiline
              style={[styles.input, { minHeight: 80, textAlignVertical: 'top', color: colors.text, borderColor: colors.border, backgroundColor: isDark ? '#111827' : '#fff' }]}
            />

            <Text style={{ color: colors.textSecondary, fontWeight: '700', marginTop: 8 }}>Phone</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+1-555-0123"
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? '#111827' : '#fff' }]}
            />

            <Text style={{ color: colors.textSecondary, fontWeight: '700', marginTop: 8 }}>Role</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['passenger','driver'] as const).map(r => {
                const active = roleLocal === r;
                return (
                  <Pressable
                    key={r}
                    onPress={async () => { setRoleLocal(r); try { await Haptics.selectionAsync(); } catch {} }}
                    style={({ pressed }) => ([
                      { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primary + '18' : 'transparent' },
                      { transform: [{ scale: pressed ? 0.98 : 1 }]}
                    ])}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name={r === 'driver' ? 'car-sport' : 'person'} size={14} color={active ? colors.primary : colors.textSecondary} />
                      <Text style={{ fontWeight: '800', color: active ? colors.primary : colors.textSecondary }}>{r === 'driver' ? 'Driver' : 'Passenger'}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {roleLocal === 'driver' ? (
              <>
                <Text style={{ color: colors.textSecondary, fontWeight: '700', marginTop: 16 }}>Vehicle</Text>
                <TextInput
                  value={vehicleMake}
                  onChangeText={setVehicleMake}
                  placeholder="Make (e.g., Toyota)"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? '#111827' : '#fff' }]}
                />
                <TextInput
                  value={vehicleModel}
                  onChangeText={setVehicleModel}
                  placeholder="Model (e.g., Corolla)"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? '#111827' : '#fff' }]}
                />
                <TextInput
                  value={vehicleColor}
                  onChangeText={setVehicleColor}
                  placeholder="Color (e.g., Blue)"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? '#111827' : '#fff' }]}
                />
              </>
            ) : (
              <>
                <Text style={{ color: colors.textSecondary, fontWeight: '700', marginTop: 16 }}>Preferences</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: colors.text }}>Likes music during rides</Text>
                  <Pressable onPress={() => setPrefersMusic(v => !v)} style={{ padding: 8 }} accessibilityRole="switch" accessibilityState={{ checked: prefersMusic }}>
                    <View style={{ width: 40, height: 24, borderRadius: 12, backgroundColor: prefersMusic ? colors.primary : colors.border, padding: 2 }}>
                      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff', transform: [{ translateX: prefersMusic ? 16 : 0 }] }} />
                    </View>
                  </Pressable>
                </View>
              </>
            )}

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
              <Pressable onPress={() => router.back()} style={{ flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, alignItems: 'center' }}>
                <Text style={{ fontWeight: '800', color: colors.text }}>Cancel</Text>
              </Pressable>
              <Pressable onPress={save} style={{ flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center' }}>
                <Text style={{ fontWeight: '800', color: '#fff' }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  }
});
