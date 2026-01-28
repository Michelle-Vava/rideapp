import React, { useState } from 'react';
import { Modal, View, Text, Pressable } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { useTheme } from '../../hooks/useTheme';

export type MapPickModalProps = {
  visible: boolean;
  onClose: () => void;
  onPick: (coords: { lat: number; lng: number }) => void;
};

export function MapPickModal({ visible, onClose, onPick }: MapPickModalProps) {
  const { colors } = useTheme();
  const [coord, setCoord] = useState<{ lat: number; lng: number } | null>(null);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: colors.background, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden', height: '70%' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Pressable onPress={onClose}><Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Cancel</Text></Pressable>
            <Text style={{ fontWeight: '800', color: colors.text }}>Pick on map</Text>
            <Pressable onPress={() => { if (coord) onPick(coord); onClose(); }}>
              <Text style={{ color: coord ? colors.primary : colors.textSecondary, fontWeight: '800' }}>Use</Text>
            </Pressable>
          </View>
          <MapView style={{ flex: 1 }} provider={PROVIDER_DEFAULT}
            initialRegion={{ latitude: 44.6488, longitude: -63.5752, latitudeDelta: 0.3, longitudeDelta: 0.3 }}
            onPress={(e) => setCoord({ lat: e.nativeEvent.coordinate.latitude, lng: e.nativeEvent.coordinate.longitude })}
          >
            {coord && <Marker coordinate={{ latitude: coord.lat, longitude: coord.lng }} />}
          </MapView>
        </View>
      </View>
    </Modal>
  );
}
