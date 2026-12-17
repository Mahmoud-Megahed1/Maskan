import React, { useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { buildLeafletMapHtml } from '../assets/leafletMapHtml';
import Button from './Button';
import { colors, radius } from '../theme';

interface Props {
  visible: boolean;
  latitude: number;
  longitude: number;
  onConfirm: (coords: { latitude: number; longitude: number }) => void;
  onClose: () => void;
}

/**
 * Interactive Leaflet map modal allowing property owners to tap to drop a location pin.
 */
export default function LocationPickerModal({ visible, latitude, longitude, onConfirm, onClose }: Props) {
  const webRef = useRef<WebView>(null);
  const [picked, setPicked] = useState({ latitude, longitude });

  const html = useMemo(
    () => buildLeafletMapHtml(latitude, longitude, 13, true),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible],
  );

  React.useEffect(() => {
    if (visible) {
      setPicked({ latitude, longitude });
    }
  }, [visible, latitude, longitude]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={s.wrap} edges={['top', 'bottom']}>
        <View style={s.header}>
          <TouchableOpacity onPress={onClose} style={{ marginRight: 12 }}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>Pick Property Location</Text>
            <Text style={s.sub}>Tap anywhere on the map to place the pin</Text>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          <WebView
            ref={webRef}
            originWhitelist={['*']}
            source={{ html }}
            style={StyleSheet.absoluteFill}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="compatibility"
            onMessage={(e) => {
              try {
                const msg = JSON.parse(e.nativeEvent.data) as { type?: string; latitude?: number; longitude?: number };
                if (msg.type === 'pick' && typeof msg.latitude === 'number' && typeof msg.longitude === 'number') {
                  setPicked({ latitude: msg.latitude, longitude: msg.longitude });
                }
              } catch {
              }
            }}
          />
        </View>

        <View style={s.footer}>
          <View style={s.coordsPill}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text style={s.coordsText}>
              {picked.latitude.toFixed(5)}, {picked.longitude.toFixed(5)}
            </Text>
          </View>
          <Button title="Confirm Location" onPress={() => onConfirm(picked)} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: 17, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  footer: {
    padding: 16,
    gap: 10,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  coordsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  coordsText: { fontSize: 13, fontWeight: '700', color: colors.primaryDark },
});
