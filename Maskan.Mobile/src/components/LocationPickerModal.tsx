import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { buildLeafletMapHtml } from '../assets/leafletMapHtml';
import { getCurrentGpsCoords } from '../utils';
import Button from './Button';
import { colors, radius, shadow } from '../theme';

interface Props {
  visible: boolean;
  latitude: number;
  longitude: number;
  onConfirm: (coords: { latitude: number; longitude: number }) => void;
  onClose: () => void;
}

/**
 * Interactive Leaflet map modal allowing property owners to tap to drop a location pin,
 * use the device's GPS sensor, or enter exact latitude/longitude coordinates manually.
 */
export default function LocationPickerModal({ visible, latitude, longitude, onConfirm, onClose }: Props) {
  const webRef = useRef<WebView>(null);
  const [picked, setPicked] = useState({ latitude, longitude });
  const [latText, setLatText] = useState(String(latitude));
  const [lngText, setLngText] = useState(String(longitude));
  const [mapMode, setMapMode] = useState<'streets' | 'satellite'>('streets');
  const [mapReady, setMapReady] = useState(false);
  const [locating, setLocating] = useState(false);

  const html = useMemo(
    () => buildLeafletMapHtml(latitude, longitude, 13, true),
    // Rebuild map only when modal opens so tapping doesn't reload the WebView
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible],
  );

  useEffect(() => {
    if (visible) {
      setPicked({ latitude, longitude });
      setLatText(latitude.toFixed(6));
      setLngText(longitude.toFixed(6));
      setMapMode('streets');
      setMapReady(false);
    }
  }, [visible, latitude, longitude]);

  useEffect(() => {
    if (!mapReady) return;
    webRef.current?.injectJavaScript(`window.__maskanSetMode && window.__maskanSetMode(${JSON.stringify(mapMode)}); true;`);
  }, [mapReady, mapMode]);

  const syncMapPin = (lat: number, lng: number, zoom = 15) => {
    if (!mapReady) return;
    const markerPayload = JSON.stringify([{ id: 'picked', latitude: lat, longitude: lng }]);
    webRef.current?.injectJavaScript(
      `window.__maskanUpdateMarkers && window.__maskanUpdateMarkers(${markerPayload}, "picked"); window.__maskanSetView && window.__maskanSetView(${lat}, ${lng}, ${zoom}); true;`,
    );
  };

  const applyManualCoords = (nextLatStr: string, nextLngStr: string) => {
    setLatText(nextLatStr);
    setLngText(nextLngStr);
    const nLat = Number(nextLatStr);
    const nLng = Number(nextLngStr);
    if (Number.isFinite(nLat) && Number.isFinite(nLng) && nLat >= -90 && nLat <= 90 && nLng >= -180 && nLng <= 180) {
      setPicked({ latitude: nLat, longitude: nLng });
      syncMapPin(nLat, nLng, 14);
    }
  };

  const handleUseGps = async () => {
    if (locating) return;
    setLocating(true);
    try {
      const gps = await getCurrentGpsCoords();
      if (gps) {
        setPicked(gps);
        setLatText(gps.latitude.toFixed(6));
        setLngText(gps.longitude.toFixed(6));
        syncMapPin(gps.latitude, gps.longitude, 16);
      }
    } finally {
      setLocating(false);
    }
  };

  const handleConfirm = () => {
    const nLat = Number(latText);
    const nLng = Number(lngText);
    if (!Number.isFinite(nLat) || nLat < -90 || nLat > 90) {
      return Alert.alert('Invalid latitude', 'Latitude must be between -90 and 90.');
    }
    if (!Number.isFinite(nLng) || nLng < -180 || nLng > 180) {
      return Alert.alert('Invalid longitude', 'Longitude must be between -180 and 180.');
    }
    onConfirm({ latitude: nLat, longitude: nLng });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={s.wrap} edges={['top', 'bottom']}>
        <View style={s.header}>
          <TouchableOpacity onPress={onClose} style={{ marginRight: 12 }}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>Pick Property Location</Text>
            <Text style={s.sub}>Tap on map, use device GPS, or edit coordinates</Text>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          {visible && (
            <WebView
              ref={webRef}
              originWhitelist={['*']}
              source={{ html }}
              style={StyleSheet.absoluteFill}
              javaScriptEnabled
              domStorageEnabled
              mixedContentMode="compatibility"
              onLoadEnd={() => setMapReady(true)}
              onMessage={(e) => {
                try {
                  const msg = JSON.parse(e.nativeEvent.data) as { type?: string; latitude?: number; longitude?: number };
                  if (msg.type === 'ready') {
                    setMapReady(true);
                  } else if (msg.type === 'pick' && typeof msg.latitude === 'number' && typeof msg.longitude === 'number') {
                    setPicked({ latitude: msg.latitude, longitude: msg.longitude });
                    setLatText(msg.latitude.toFixed(6));
                    setLngText(msg.longitude.toFixed(6));
                  }
                } catch {
                }
              }}
            />
          )}

          <TouchableOpacity
            style={[s.mapBtn, { bottom: 72 }]}
            accessibilityLabel="Toggle satellite map"
            onPress={() => setMapMode((m) => (m === 'streets' ? 'satellite' : 'streets'))}
          >
            <Ionicons name={mapMode === 'streets' ? 'earth' : 'map'} size={22} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.mapBtn, { bottom: 16 }]}
            accessibilityLabel="Use my GPS location"
            onPress={handleUseGps}
            disabled={locating}
          >
            {locating ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="locate" size={22} color={colors.primary} />
            )}
          </TouchableOpacity>
        </View>

        <View style={s.footer}>
          <View style={s.coordsRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.coordLabel}>Latitude</Text>
              <TextInput
                value={latText}
                onChangeText={(t) => applyManualCoords(t, lngText)}
                keyboardType="numbers-and-punctuation"
                style={s.coordInput}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.coordLabel}>Longitude</Text>
              <TextInput
                value={lngText}
                onChangeText={(t) => applyManualCoords(latText, t)}
                keyboardType="numbers-and-punctuation"
                style={s.coordInput}
              />
            </View>
          </View>
          <Button
            title={`Confirm (${picked.latitude.toFixed(4)}, ${picked.longitude.toFixed(4)})`}
            onPress={handleConfirm}
          />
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
  mapBtn: {
    position: 'absolute',
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  footer: {
    padding: 16,
    gap: 12,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  coordsRow: { flexDirection: 'row', gap: 10 },
  coordLabel: { fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: 4 },
  coordInput: {
    height: 42,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 14,
    color: colors.text,
  },
});
