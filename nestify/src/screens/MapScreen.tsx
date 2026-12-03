import React, { useMemo, useRef, useState } from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../components/Common';
import { Stats } from '../components/PropertyCard';
import { api } from '../api';
import { useToggleSave } from '../hooks';
import { colors, radius, shadow } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { priceLabel } from '../utils';

type Props = NativeStackScreenProps<RootStackParamList, 'Map'>;

const CAIRO: Region = { latitude: 30.0444, longitude: 31.2357, latitudeDelta: 0.35, longitudeDelta: 0.35 };

export default function MapScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const toggle = useToggleSave();
  const baseFilters = route.params?.filters;
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(baseFilters?.query ?? '');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filters = useMemo(() => ({ ...baseFilters, query: submitted.trim() || undefined }), [baseFilters, submitted]);
  const { data } = useQuery({ queryKey: ['properties', 'map', filters], queryFn: () => api.getProperties(filters) });

  const items = data?.items ?? [];
  const selected = items.find((p) => p.id === selectedId) ?? null;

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
          placeholder={submitted ? submitted : 'Search in this area'}
          placeholderTextColor={colors.muted}
          style={s.searchInput}
          returnKeyType="search"
          onSubmitEditing={() => setSubmitted(text)}
        />
        {submitted ? (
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

      <View style={{ flex: 1 }}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          provider={PROVIDER_GOOGLE}
          initialRegion={CAIRO}
          onPress={() => setSelectedId(null)}
          toolbarEnabled={false}
        >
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
          style={[s.locate, { bottom: selected ? 150 : 24 }]}
          onPress={() => mapRef.current?.animateToRegion(CAIRO, 500)}
        >
          <Ionicons name="locate" size={22} color={colors.primary} />
        </TouchableOpacity>

        {selected && (
          <TouchableOpacity
            activeOpacity={0.95}
            style={[s.card, { marginBottom: Math.max(insets.bottom, 12) }]}
            onPress={() => navigation.navigate('PropertyDetails', { id: selected.id })}
          >
            <Image source={{ uri: selected.images[0] }} style={s.cardImg} />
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
            <TouchableOpacity onPress={() => toggle.mutate(selected)} style={s.cardHeart}>
              <Ionicons name={selected.isSaved ? 'heart' : 'heart-outline'} size={22} color={selected.isSaved ? colors.danger : colors.danger} />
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
  pin: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  locate: { position: 'absolute', right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  card: { position: 'absolute', left: 16, right: 16, bottom: 0, flexDirection: 'row', padding: 10, borderRadius: radius.lg, backgroundColor: colors.white, ...shadow.card },
  cardImg: { width: 92, height: 92, borderRadius: radius.md, backgroundColor: colors.surface },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  cardLoc: { fontSize: 11, color: colors.muted, marginTop: 2 },
  cardPrice: { fontSize: 14, fontWeight: '800', color: colors.text, marginVertical: 6 },
  cardHeart: { position: 'absolute', top: 10, right: 12 },
});
