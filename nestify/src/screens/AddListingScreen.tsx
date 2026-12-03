import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Screen } from '../components/Common';
import Header from '../components/Header';
import Field from '../components/Field';
import Chip from '../components/Chip';
import Button from '../components/Button';
import { api, errorMessage } from '../api';
import { colors, radius } from '../theme';
import { RootStackParamList, useNav } from '../navigation/types';
import { AMENITIES, ListingType, PROPERTY_TYPES, PropertyType, ValuationResult } from '../types';
import { formatEGP, pickImages } from '../utils';

export default function AddListingScreen() {
  const nav = useNav();
  const route = useRoute<RouteProp<RootStackParamList, 'AddListing'>>();
  const existing = route.params?.property;
  const isEdit = Boolean(existing);
  const qc = useQueryClient();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [listingType, setListingType] = useState<ListingType>(existing?.listingType ?? 'sale');
  const [type, setType] = useState<PropertyType>(existing?.type ?? 'Apartment');
  const [location, setLocation] = useState(existing?.location ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [beds, setBeds] = useState(existing ? String(existing.beds) : '');
  const [baths, setBaths] = useState(existing ? String(existing.baths) : '');
  const [area, setArea] = useState(existing ? String(existing.area) : '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [lat, setLat] = useState(existing ? String(existing.latitude) : '30.0444');
  const [lng, setLng] = useState(existing ? String(existing.longitude) : '31.2357');
  const [amenities, setAmenities] = useState<string[]>(existing?.amenities ?? []);
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const [aiResult, setAiResult] = useState<ValuationResult | null>(null);

  const buildPayload = () => ({
    title: title.trim(),
    type,
    listingType,
    category: existing?.category,
    location: location.trim(),
    price: Number(price),
    beds: Number(beds) || 0,
    baths: Number(baths) || 0,
    area: Number(area) || 0,
    description: description.trim(),
    amenities,
    latitude: Number(lat) || 30.0444,
    longitude: Number(lng) || 31.2357,
  });

  const save = useMutation({
    mutationFn: () =>
      existing
        ? api.updateListing(existing.id, buildPayload(), images)
        : api.createListing(buildPayload(), images),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mine'] });
      qc.invalidateQueries({ queryKey: ['featured'] });
      qc.invalidateQueries({ queryKey: ['properties'] });
      qc.invalidateQueries({ queryKey: ['saved'] });
      if (existing) qc.invalidateQueries({ queryKey: ['property', existing.id] });
      nav.goBack();
    },
    onError: (e) => Alert.alert(isEdit ? 'Could not update listing' : 'Could not create listing', errorMessage(e)),
  });

  const estimate = useMutation({
    mutationFn: () => {
      const locParts = location.split(',').map((x) => x.trim()).filter(Boolean);
      const district = locParts[0] || 'New Cairo - El Lotus';
      const city = locParts[1] || 'Cairo';
      return api.estimatePrice({
        city,
        district,
        propertyType: type,
        listingType,
        area: Number(area) || 120,
        bedrooms: Number(beds) || 2,
        bathrooms: Number(baths) || 2,
        finishing: 'Lux',
        askingPrice: Number(price) || 1000000,
        amenities,
      });
    },
    onSuccess: (res) => setAiResult(res),
    onError: (e) => Alert.alert('AI Estimation Unavailable', errorMessage(e)),
  });

  const submit = () => {
    if (title.trim().length < 5) return Alert.alert('Invalid title', 'Title must be at least 5 characters.');
    if (!location.trim()) return Alert.alert('Missing location', 'Please enter a location or district.');
    if (!(Number(price) >= 1000)) return Alert.alert('Invalid price', 'Enter a valid price (at least 1,000 EGP).');
    if (!(Number(area) >= 1)) return Alert.alert('Invalid area', 'Enter a valid area in m².');
    if (description.trim().length < 10) return Alert.alert('Invalid description', 'Description must be at least 10 characters.');
    save.mutate();
  };

  const toggleAmenity = (a: string) => setAmenities((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title={isEdit ? 'Edit Listing' : 'Add Listing'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Field label="Title" value={title} onChangeText={setTitle} placeholder="Luxury Apartment" autoCapitalize="words" />

          <Text style={s.label}>Listing type</Text>
          <View style={s.row}>
            <Chip label="For Sale" active={listingType === 'sale'} onPress={() => setListingType('sale')} style={{ flex: 1 }} />
            <Chip label="For Rent" active={listingType === 'rent'} onPress={() => setListingType('rent')} style={{ flex: 1 }} />
          </View>

          <Text style={s.label}>Property type</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {PROPERTY_TYPES.map((t) => (
              <Chip key={t} label={t} active={type === t} onPress={() => setType(t)} />
            ))}
          </View>

          <View style={{ height: 14 }} />
          <Field label="Location" icon="location-outline" value={location} onChangeText={setLocation} placeholder="New Cairo" autoCapitalize="words" />
          <Field label={listingType === 'rent' ? 'Price per month (EGP)' : 'Price (EGP)'} value={price} onChangeText={setPrice} placeholder="7500000" keyboardType="numeric" />
          <View style={s.row}>
            <View style={{ flex: 1 }}><Field label="Beds" value={beds} onChangeText={setBeds} keyboardType="numeric" placeholder="3" /></View>
            <View style={{ flex: 1 }}><Field label="Baths" value={baths} onChangeText={setBaths} keyboardType="numeric" placeholder="2" /></View>
            <View style={{ flex: 1 }}><Field label="Area m²" value={area} onChangeText={setArea} keyboardType="numeric" placeholder="180" /></View>
          </View>

          <TouchableOpacity
            style={s.aiBtn}
            onPress={() => {
              if (!(Number(area) >= 15)) return Alert.alert('Area required', 'Enter area (at least 15 m²) for AI estimation.');
              estimate.mutate();
            }}
            disabled={estimate.isPending}
          >
            <Ionicons name="sparkles" size={16} color={colors.primary} />
            <Text style={s.aiBtnText}>{estimate.isPending ? 'Calculating fair price...' : 'Check Fair Price with AI'}</Text>
          </TouchableOpacity>

          {aiResult && (
            <View style={s.aiCard}>
              <Text style={s.aiTitle}>AI Suggested Price: {formatEGP(aiResult.estimatedFairPrice)}</Text>
              <Text style={s.aiSub}>
                {formatEGP(aiResult.pricePerSqm)} / m² · Confidence {Math.round(aiResult.confidenceScore * 100)}%
              </Text>
            </View>
          )}

          <Field label="Description" value={description} onChangeText={setDescription} multiline autoCapitalize="sentences" placeholder="Describe the property..." />

          <Text style={s.label}>Amenities</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {AMENITIES.map((a) => (
              <Chip key={a} label={a} active={amenities.includes(a)} onPress={() => toggleAmenity(a)} />
            ))}
          </View>

          <View style={{ height: 14 }} />
          <View style={s.row}>
            <View style={{ flex: 1 }}><Field label="Latitude" value={lat} onChangeText={setLat} keyboardType="numeric" /></View>
            <View style={{ flex: 1 }}><Field label="Longitude" value={lng} onChangeText={setLng} keyboardType="numeric" /></View>
          </View>

          <View style={s.photosHeader}>
            <Text style={s.label}>Photos</Text>
            {images.length > 0 && (
              <TouchableOpacity onPress={() => setImages([])}>
                <Text style={s.clearAll}>Clear all</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {images.map((uri) => (
              <View key={uri}>
                <Image source={{ uri }} style={s.thumb} />
                <TouchableOpacity style={s.remove} onPress={() => setImages((cur) => cur.filter((u) => u !== uri))}>
                  <Ionicons name="close" size={12} color={colors.white} />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity
              style={[s.thumb, s.add]}
              onPress={async () => {
                const picked = await pickImages(true);
                if (picked.length) setImages((cur) => [...cur, ...picked].slice(0, 10));
              }}
            >
              <Ionicons name="camera-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <Button title={isEdit ? 'Save changes' : 'Publish listing'} onPress={submit} loading={save.isPending} style={{ marginTop: 24 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10 },
  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    marginBottom: 12,
  },
  aiBtnText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  aiCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 14,
  },
  aiTitle: { fontSize: 14, fontWeight: '800', color: colors.primary },
  aiSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  thumb: { width: 76, height: 76, borderRadius: radius.md, backgroundColor: colors.surface },
  photosHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  clearAll: { fontSize: 13, fontWeight: '600', color: colors.danger },
  add: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary, backgroundColor: colors.primaryLight },
  remove: { position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
});
