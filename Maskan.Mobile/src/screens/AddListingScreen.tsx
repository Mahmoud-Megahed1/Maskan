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
import { invalidatePropertyQueries } from '../hooks';
import { colors, radius } from '../theme';
import { RootStackParamList, useNav } from '../navigation/types';
import { AMENITIES, ListingType, PROPERTY_TYPES, PropertyCategory, PropertyType, ValuationResult } from '../types';
import { formatEGP, pickImages } from '../utils';

const CATEGORIES: { value: PropertyCategory; label: string }[] = [
  { value: 'residential', label: 'Residential' },
  { value: 'new_projects', label: 'New Projects' },
  { value: 'commercial', label: 'Commercial' },
];

export default function AddListingScreen() {
  const nav = useNav();
  const route = useRoute<RouteProp<RootStackParamList, 'AddListing'>>();
  const existing = route.params?.property;
  const isEdit = Boolean(existing);
  const qc = useQueryClient();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [listingType, setListingType] = useState<ListingType>(existing?.listingType ?? 'sale');
  const [category, setCategory] = useState<PropertyCategory>(existing?.category ?? 'residential');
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

  const numPrice = Number(price.replace(/,/g, ''));
  const numArea = Number(area.replace(/,/g, ''));
  const numBeds = Number(beds || '0');
  const numBaths = Number(baths || '0');
  const numLat = lat.trim() === '' ? 30.0444 : Number(lat);
  const numLng = lng.trim() === '' ? 31.2357 : Number(lng);

  const buildPayload = () => ({
    title: title.trim(),
    type,
    listingType,
    category,
    location: location.trim(),
    price: numPrice,
    beds: numBeds,
    baths: numBaths,
    area: numArea,
    description: description.trim(),
    amenities,
    latitude: numLat,
    longitude: numLng,
  });

  const save = useMutation({
    mutationFn: () =>
      existing
        ? api.updateListing(existing.id, buildPayload(), images)
        : api.createListing(buildPayload(), images),
    onSuccess: () => {
      invalidatePropertyQueries(qc);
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
      const defaultAsking = listingType === 'rent' ? 25000 : 5000000;
      const safeAsking = Number.isFinite(numPrice) && numPrice >= 1 ? numPrice : defaultAsking;
      return api.estimatePrice({
        city,
        district,
        propertyType: type,
        listingType,
        area: Math.min(Math.max(numArea || 120, 11), 5000),
        bedrooms: Math.min(Math.max(Math.trunc(numBeds || 0), 0), 30),
        bathrooms: Math.min(Math.max(Math.trunc(numBaths || 0), 0), 30),
        finishing: 'Lux',
        askingPrice: safeAsking,
        amenities,
      });
    },
    onSuccess: (res) => setAiResult(res),
    onError: (e) => Alert.alert('AI Estimation Unavailable', errorMessage(e)),
  });

  const submit = () => {
    const trimmedTitle = title.trim();
    const trimmedLoc = location.trim();
    const trimmedDesc = description.trim();

    if (trimmedTitle.length < 5 || trimmedTitle.length > 150) {
      return Alert.alert('Invalid title', 'Title must be between 5 and 150 characters.');
    }
    if (!trimmedLoc || trimmedLoc.length > 250) {
      return Alert.alert('Invalid location', 'Enter a location up to 250 characters.');
    }
    if (!Number.isFinite(numPrice) || numPrice < 1000 || numPrice > 1_000_000_000) {
      return Alert.alert('Invalid price', 'Enter a price between 1,000 and 1,000,000,000 EGP.');
    }
    if (!Number.isFinite(numArea) || numArea < 1 || numArea > 10000) {
      return Alert.alert('Invalid area', 'Enter an area between 1 and 10,000 m².');
    }
    if (!Number.isInteger(numBeds) || numBeds < 0 || numBeds > 50) {
      return Alert.alert('Invalid bedrooms', 'Beds must be a whole number between 0 and 50.');
    }
    if (!Number.isInteger(numBaths) || numBaths < 0 || numBaths > 20) {
      return Alert.alert('Invalid bathrooms', 'Baths must be a whole number between 0 and 20.');
    }
    if (trimmedDesc.length < 10 || trimmedDesc.length > 3000) {
      return Alert.alert('Invalid description', 'Description must be between 10 and 3,000 characters.');
    }
    if (!Number.isFinite(numLat) || numLat < -90 || numLat > 90) {
      return Alert.alert('Invalid latitude', 'Latitude must be between -90 and 90.');
    }
    if (!Number.isFinite(numLng) || numLng < -180 || numLng > 180) {
      return Alert.alert('Invalid longitude', 'Longitude must be between -180 and 180.');
    }
    save.mutate();
  };

  const toggleAmenity = (a: string) => setAmenities((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title={isEdit ? 'Edit Listing' : 'Add Listing'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Field label="Title" value={title} onChangeText={setTitle} placeholder="Luxury Apartment" autoCapitalize="words" />

          <Text style={s.label}>Listing type</Text>
          <View style={s.row}>
            <Chip label="For Sale" active={listingType === 'sale'} onPress={() => setListingType('sale')} style={{ flex: 1 }} />
            <Chip label="For Rent" active={listingType === 'rent'} onPress={() => setListingType('rent')} style={{ flex: 1 }} />
          </View>

          <Text style={[s.label, { marginTop: 14 }]}>Category</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {CATEGORIES.map((c) => (
              <Chip key={c.value} label={c.label} active={category === c.value} onPress={() => setCategory(c.value)} />
            ))}
          </View>

          <Text style={[s.label, { marginTop: 14 }]}>Property type</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {PROPERTY_TYPES.map((t) => (
              <Chip key={t} label={t} active={type === t} onPress={() => setType(t)} />
            ))}
          </View>

          <View style={{ height: 14 }} />
          <Field label="Location" icon="location-outline" value={location} onChangeText={setLocation} placeholder="El Lotus, New Cairo" autoCapitalize="words" />
          <Field label={listingType === 'rent' ? 'Price per month (EGP)' : 'Price (EGP)'} value={price} onChangeText={setPrice} placeholder="7500000" keyboardType="numeric" />
          <View style={s.row}>
            <View style={{ flex: 1 }}><Field label="Beds" value={beds} onChangeText={setBeds} keyboardType="numeric" placeholder="3" /></View>
            <View style={{ flex: 1 }}><Field label="Baths" value={baths} onChangeText={setBaths} keyboardType="numeric" placeholder="2" /></View>
            <View style={{ flex: 1 }}><Field label="Area m²" value={area} onChangeText={setArea} keyboardType="numeric" placeholder="180" /></View>
          </View>

          <TouchableOpacity
            style={s.aiBtn}
            onPress={() => {
              if (!Number.isFinite(numArea) || numArea < 15 || numArea > 5000) {
                return Alert.alert('Invalid area', 'Enter an area between 15 and 5,000 m² for AI estimation.');
              }
              estimate.mutate();
            }}
            disabled={estimate.isPending}
          >
            <Ionicons name="sparkles" size={16} color={colors.primary} />
            <Text style={s.aiBtnText}>{estimate.isPending ? 'Calculating fair price...' : 'Check Fair Price with AI'}</Text>
          </TouchableOpacity>

          {aiResult && (
            <View style={s.aiCard}>
              <Text style={s.aiTitle}>
                AI Suggested Price: {formatEGP(aiResult.estimatedFairPrice)}
                {listingType === 'rent' ? ' / month' : ''}
              </Text>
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
            <View style={{ flex: 1 }}><Field label="Latitude" value={lat} onChangeText={setLat} keyboardType="decimal-pad" /></View>
            <View style={{ flex: 1 }}><Field label="Longitude" value={lng} onChangeText={setLng} keyboardType="decimal-pad" /></View>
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
            {images.map((uri, idx) => (
              <View key={`${uri}-${idx}`}>
                <Image source={{ uri }} style={s.thumb} />
                <TouchableOpacity style={s.remove} onPress={() => setImages((cur) => cur.filter((_, i) => i !== idx))}>
                  <Ionicons name="close" size={12} color={colors.white} />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity
              style={[s.thumb, s.add]}
              onPress={async () => {
                const picked = await pickImages(true);
                if (picked.length) {
                  setImages((cur) => Array.from(new Set([...cur, ...picked])).slice(0, 10));
                }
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
