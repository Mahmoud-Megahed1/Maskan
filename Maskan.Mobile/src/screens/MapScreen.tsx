import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region, UrlTile } from 'react-native-maps';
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
import { priceLabel } from '../utils';

type Props = NativeStackScreenProps<RootStackParamList, 'Map'>;

const CAIRO: Region = { latitude: 30.0444, longitude: 31.2357, latitudeDelta: 0.35, longitudeDelta: 0.35 };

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
  const mapRef = useRef<MapView>(null);
  const toggle = useToggleSave();
  const baseFilters = route.params?.filters;
  const focusId = route.params?.focusId;
  const focusCoords = route.params?.focusCoords;
  const [text, setText] = useState(baseFilters?.query ?? '');
  const [submitted, setSubmitted] = useState(baseFilters?.query ?? '');
  const [selectedId, setSelectedId] = useState<string | null>(focusId ?? null);
  const [mapMode, setMapMode] = useState<'streets' | 'satellite'>('streets');
  const [mapReady, setMapReady] = useState(false);

  const initialRegion: Region = focusCoords && hasValidCoords(focusCoords.latitude, focusCoords.longitude)
    ? { latitude: focusCoords.latitude, longitude: focusCoords.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }
    : CAIRO;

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
    if (focusCoords && hasValidCoords(focusCoords.latitude, focusCoords.longitude)) {
      mapRef.current?.animateToRegion(
        { latitude: focusCoords.latitude, longitude: focusCoords.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 },
        400,
      );
    }
  }, [focusCoords]);

  const recenter = () => {
    const target = selected
      ? { latitude: selected.latitude, longitude: selected.longitude, latitudeDelta: 0.08, longitudeDelta: 0.08 }
      : items.length > 0
        ? { latitude: items[0].latitude, longitude: items[0].longitude, latitudeDelta: 0.25, longitudeDelta: 0.25 }
        : CAIRO;
    mapRef.current?.animateToRegion(target, 500);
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
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          provider={PROVIDER_GOOGLE}
          mapType="none"
          initialRegion={initialRegion}
          onMapReady={() => setMapReady(true)}
          onPress={() => setSelectedId(null)}
          toolbarEnabled={false}
        >
          {mapReady && mapMode === 'streets' ? (
            <UrlTile
              key="streets-tile"
              urlTemplate="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
              maximumZ={19}
              flipY={false}
              zIndex={0}
            />
          ) : mapReady ? (
            <>
              <UrlTile
                key="sat-imagery-tile"
                urlTemplate="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                maximumZ={19}
                flipY={false}
                zIndex={0}
              />
              <UrlTile
                key="sat-labels-tile"
                urlTemplate="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                maximumZ={19}
                flipY={false}
                zIndex={1}
              />
            </>
          ) : null}
          {items.map((p) => (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.latitude, longitude: p.longitude }}
              onPress={() => setSelectedId(p.id)}
            >
              <View style={[s.pin, p.id === selectedId && { backgroundColor: colors.primaryDark, transform: [{ scale: 1.15 }] }]}>
                <Ionicons name="home" size={16} color={colors.white} />
              </View>
            </Marker>
          ))}
        </MapView>

        <TouchableOpacity
          style={[s.locate, { bottom: selected ? 204 : 78 }]}
          accessibilityLabel="Toggle satellite map"
          onPress={() => setMapMode((m) => (m === 'streets' ? 'satellite' : 'streets'))}
        >
          <Ionicons name={mapMode === 'streets' ? 'earth' : 'map'} size={22} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity style={[s.locate, { bottom: selected ? 150 : 24 }]} onPress={recenter}>
          <Ionicons name="locate" size={22} color={colors.primary} />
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
  pin: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  locate: { position: 'absolute', right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  card: { position: 'absolute', left: 16, right: 16, bottom: 0, flexDirection: 'row', padding: 10, borderRadius: radius.lg, backgroundColor: colors.white, ...shadow.card },
  cardImg: { width: 92, height: 92, borderRadius: radius.md, backgroundColor: colors.surface },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  cardLoc: { fontSize: 11, color: colors.muted, marginTop: 2 },
  cardPrice: { fontSize: 14, fontWeight: '800', color: colors.text, marginVertical: 6 },
  cardHeart: { position: 'absolute', top: 10, right: 12 },
  cardNav: { position: 'absolute', bottom: 10, right: 12 },
});
