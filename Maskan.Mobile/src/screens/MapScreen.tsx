import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../components/Common';
import { Stats } from '../components/PropertyCard';
import { api, errorMessage } from '../api';
import { useToggleSave } from '../hooks';
import { colors, radius, shadow } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { getCurrentGpsCoords, priceLabel } from '../utils';
import { buildLeafletMapHtml } from '../assets/leafletMapHtml';

type Props = NativeStackScreenProps<RootStackParamList, 'Map'>;

const CAIRO = { latitude: 30.0444, longitude: 31.2357 };

const hasValidCoords = (lat: number, lng: number) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  lat >= -90 &&
  lat <= 90 &&
  lng >= -180 &&
  lng <= 180 &&
  !(lat === 0 && lng === 0);

export default function MapScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const webRef = useRef<WebView>(null);
  const toggle = useToggleSave();
  const baseFilters = route.params?.filters;
  const focusId = route.params?.focusId;
  const focusCoords = route.params?.focusCoords;
  const [text, setText] = useState(baseFilters?.query ?? '');
  const [submitted, setSubmitted] = useState(baseFilters?.query ?? '');
  const [selectedId, setSelectedId] = useState<string | null>(focusId ?? null);
  const [mapMode, setMapMode] = useState<'streets' | 'satellite'>('streets');
  const [mapReady, setMapReady] = useState(false);
  const [locating, setLocating] = useState(false);

  const hasFocus = Boolean(focusCoords && hasValidCoords(focusCoords.latitude, focusCoords.longitude));
  const mapHtml = useMemo(
    () =>
      buildLeafletMapHtml(
        hasFocus && focusCoords ? focusCoords.latitude : CAIRO.latitude,
        hasFocus && focusCoords ? focusCoords.longitude : CAIRO.longitude,
        hasFocus ? 14 : 10,
      ),
    [],
  );

  const filters = useMemo(
    () => ({ ...baseFilters, query: submitted.trim() || undefined, pageSize: 50 }),
    [baseFilters, submitted],
  );
  const { data, error } = useQuery({
    queryKey: ['properties', 'map', filters],
    queryFn: () => api.getProperties(filters),
  });

  const items = useMemo(
    () => (data?.items ?? []).filter((p) => hasValidCoords(p.latitude, p.longitude)),
    [data],
  );
  const selected = items.find((p) => p.id === selectedId) ?? null;

  useEffect(() => {
    if (!mapReady) return;
    const payload = items.map((p) => ({ id: p.id, latitude: p.latitude, longitude: p.longitude }));
    const script = `window.__maskanUpdateMarkers && window.__maskanUpdateMarkers(${JSON.stringify(payload)}, ${JSON.stringify(selectedId)}); true;`;
    webRef.current?.injectJavaScript(script);
  }, [mapReady, items, selectedId]);

  useEffect(() => {
    if (!mapReady) return;
    webRef.current?.injectJavaScript(`window.__maskanSetMode && window.__maskanSetMode(${JSON.stringify(mapMode)}); true;`);
  }, [mapReady, mapMode]);

  useEffect(() => {
    if (!mapReady) return;
    if (focusCoords && hasValidCoords(focusCoords.latitude, focusCoords.longitude)) {
      webRef.current?.injectJavaScript(
        `window.__maskanSetView && window.__maskanSetView(${focusCoords.latitude}, ${focusCoords.longitude}, 14); true;`,
      );
    }
  }, [mapReady, focusCoords]);

  useEffect(() => {
    if (!mapReady || !submitted.trim() || items.length === 0) return;
    webRef.current?.injectJavaScript(
      `window.__maskanSetView && window.__maskanSetView(${items[0].latitude}, ${items[0].longitude}, 12); true;`,
    );
  }, [mapReady, submitted, items]);

  const recenterToGps = async () => {
    if (!mapReady || locating) return;
    setLocating(true);
    try {
      const gps = await getCurrentGpsCoords();
      if (gps) {
        webRef.current?.injectJavaScript(
          `window.__maskanSetUserLocation && window.__maskanSetUserLocation(${gps.latitude}, ${gps.longitude}); window.__maskanSetView && window.__maskanSetView(${gps.latitude}, ${gps.longitude}, 16); true;`,
        );
      } else {
        const target = selected
          ? { lat: selected.latitude, lng: selected.longitude, zoom: 14 }
          : items.length > 0
            ? { lat: items[0].latitude, lng: items[0].longitude, zoom: 11 }
            : { lat: CAIRO.latitude, lng: CAIRO.longitude, zoom: 10 };
        webRef.current?.injectJavaScript(
          `window.__maskanSetView && window.__maskanSetView(${target.lat}, ${target.lng}, ${target.zoom}); true;`,
        );
      }
    } finally {
      setLocating(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 14 }}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={s.title}>Map</Text>
      </View>
      <View style={s.searchBox}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Search in this area"
          placeholderTextColor={colors.muted}
          style={s.searchInput}
          returnKeyType="search"
          onSubmitEditing={() => setSubmitted(text)}
        />
        {text || submitted ? (
          <TouchableOpacity
            onPress={() => {
              setText('');
              setSubmitted('');
            }}
          >
            <Ionicons name="close" size={20} color={colors.text} />
          </TouchableOpacity>
        ) : null}
      </View>

      {error ? (
        <View style={s.errBanner}>
          <Text style={s.errText}>{errorMessage(error)}</Text>
        </View>
      ) : null}

      <View style={{ flex: 1 }}>
        <WebView
          ref={webRef}
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={StyleSheet.absoluteFill}
          javaScriptEnabled
          domStorageEnabled
          mixedContentMode="compatibility"
          overScrollMode="never"
          onLoadEnd={() => setMapReady(true)}
          onMessage={(event) => {
            try {
              const msg = JSON.parse(event.nativeEvent.data) as { type?: string; id?: string };
              if (msg.type === 'ready') {
                setMapReady(true);
              } else if (msg.type === 'select' && msg.id) {
                setSelectedId(msg.id);
              } else if (msg.type === 'clear') {
                setSelectedId(null);
              }
            } catch {
            }
          }}
        />

        <TouchableOpacity
          style={[s.locate, { bottom: selected ? 204 : 78 }]}
          accessibilityLabel="Toggle satellite map"
          onPress={() => setMapMode((m) => (m === 'streets' ? 'satellite' : 'streets'))}
        >
          <Ionicons name={mapMode === 'streets' ? 'earth' : 'map'} size={22} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.locate, { bottom: selected ? 150 : 24 }]}
          accessibilityLabel="Center map on my GPS location"
          onPress={recenterToGps}
          disabled={locating}
        >
          {locating ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Ionicons name="locate" size={22} color={colors.primary} />
          )}
        </TouchableOpacity>

        {selected && (
          <TouchableOpacity
            activeOpacity={0.95}
            style={[s.card, { marginBottom: Math.max(insets.bottom, 12) }]}
            onPress={() => navigation.navigate('PropertyDetails', { id: selected.id })}
          >
            {selected.images[0] ? (
              <Image source={{ uri: selected.images[0] }} style={s.cardImg} />
            ) : (
              <View style={[s.cardImg, { alignItems: 'center', justifyContent: 'center' }]}>
                <Ionicons name="home-outline" size={26} color={colors.muted} />
              </View>
            )}
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.cardTitle} numberOfLines={1}>
                {selected.title} · {selected.listingType === 'sale' ? 'Sale' : 'Rent'}
              </Text>
              <Text style={s.cardLoc} numberOfLines={1}>
                {selected.location}
              </Text>
              <Text style={s.cardPrice}>{priceLabel(selected)}</Text>
              <Stats p={selected} />
            </View>
            <TouchableOpacity
              onPress={() => toggle.mutate(selected)}
              disabled={toggle.isPending}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={s.cardHeart}
            >
              <Ionicons name={selected.isSaved ? 'heart' : 'heart-outline'} size={22} color={selected.isSaved ? colors.danger : colors.muted} />
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityLabel="Open in Google Maps"
              onPress={() =>
                void Linking.openURL(
                  `https://www.google.com/maps/search/?api=1&query=${selected.latitude},${selected.longitude}`,
                )
              }
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={s.cardNav}
            >
              <Ionicons name="navigate-outline" size={20} color={colors.primary} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, padding: 0 },
  errBanner: { marginHorizontal: 16, marginBottom: 8, padding: 10, borderRadius: radius.sm, backgroundColor: '#FEE2E2' },
  errText: { color: colors.danger, fontSize: 12, fontWeight: '600' },
  locate: { position: 'absolute', right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  card: { position: 'absolute', left: 16, right: 16, bottom: 0, flexDirection: 'row', padding: 10, borderRadius: radius.lg, backgroundColor: colors.white, ...shadow.card },
  cardImg: { width: 92, height: 92, borderRadius: radius.md, backgroundColor: colors.surface },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  cardLoc: { fontSize: 11, color: colors.muted, marginTop: 2 },
  cardPrice: { fontSize: 14, fontWeight: '800', color: colors.text, marginVertical: 6 },
  cardHeart: { position: 'absolute', top: 10, right: 12 },
  cardNav: { position: 'absolute', bottom: 10, right: 12 },
});
