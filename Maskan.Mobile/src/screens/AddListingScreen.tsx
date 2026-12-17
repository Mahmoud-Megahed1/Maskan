import React, { useMemo, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Screen } from '../components/Common';
import Header from '../components/Header';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import StepperField from '../components/StepperField';
import LocationPickerModal from '../components/LocationPickerModal';
import Chip from '../components/Chip';
import Button from '../components/Button';
import { api, errorMessage } from '../api';
import { getDefaultCoordsForLocation, matchCityAndDistrict } from '../data/locations';
import { invalidatePropertyQueries, useLocations } from '../hooks';
import { colors, radius } from '../theme';
import { RootStackParamList, useNav } from '../navigation/types';
import {
  AMENITIES,
  FINISHING_OPTIONS,
  FinishingType,
  ListingType,
  PROPERTY_TYPES,
  PropertyCategory,
  PropertyType,
  ValuationResult,
} from '../types';
import { formatEGP, getCurrentGpsCoords, pickImages } from '../utils';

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
  const { data: cities } = useLocations();

  const initialLoc = useMemo(
    () => matchCityAndDistrict(cities, existing?.location),
    // Only compute once on mount from existing property
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const initialCoords = useMemo(
    () =>
      existing
        ? { latitude: existing.latitude, longitude: existing.longitude }
        : getDefaultCoordsForLocation(initialLoc.cityName, initialLoc.districtName),
    [existing, initialLoc],
  );

  const [title, setTitle] = useState(existing?.title ?? '');
  const [listingType, setListingType] = useState<ListingType>(existing?.listingType ?? 'sale');
  const [category, setCategory] = useState<PropertyCategory>(existing?.category ?? 'residential');
  const [type, setType] = useState<PropertyType>(existing?.type ?? 'Apartment');
  const [finishing, setFinishing] = useState<FinishingType>(existing?.finishing ?? 'Lux');
  const [city, setCity] = useState(initialLoc.cityName);
  const [district, setDistrict] = useState(initialLoc.districtName);
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [beds, setBeds] = useState(existing ? existing.beds : 3);
  const [baths, setBaths] = useState(existing ? existing.baths : 2);
  const [area, setArea] = useState(existing ? String(existing.area) : '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [coords, setCoords] = useState(initialCoords);
  const [pinCustomized, setPinCustomized] = useState(isEdit);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [amenities, setAmenities] = useState<string[]>(existing?.amenities ?? []);
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const [aiResult, setAiResult] = useState<ValuationResult | null>(null);

  const cityOptions = useMemo(
    () => cities.map((c) => ({ value: c.nameEn, label: c.nameEn, subtitle: c.nameAr })),
    [cities],
  );

  const selectedCityObj = useMemo(() => cities.find((c) => c.nameEn === city) ?? cities[0], [cities, city]);

  const districtOptions = useMemo(
    () =>
      (selectedCityObj?.districts ?? []).map((d) => ({
        value: d.nameEn,
        label: d.nameEn,
        subtitle: d.nameAr,
      })),
    [selectedCityObj],
  );

  const selectedDistrictObj = useMemo(
    () => selectedCityObj?.districts.find((d) => d.nameEn === district),
    [selectedCityObj, district],
  );

  const handleSelectCity = (nextCity: string) => {
    setCity(nextCity);
    const foundCity = cities.find((c) => c.nameEn === nextCity);
    const firstDist = foundCity?.districts[0]?.nameEn ?? '';
    setDistrict(firstDist);
    if (!pinCustomized) {
      setCoords(getDefaultCoordsForLocation(nextCity, firstDist));
    }
  };

  const handleSelectDistrict = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    if (!pinCustomized) {
      setCoords(getDefaultCoordsForLocation(city, nextDistrict));
    }
  };

  const numPrice = Number(price.replace(/,/g, ''));
  const numArea = Number(area.replace(/,/g, ''));

  const buildPayload = () => ({
    title: title.trim(),
    type,
    listingType,
    category,
    finishing,
    location: `${district}, ${city}`,
    districtId: selectedDistrictObj && selectedDistrictObj.id > 0 ? selectedDistrictObj.id : undefined,
    price: numPrice,
    beds,
    baths,
    area: numArea,
    description: description.trim(),
    amenities,
    latitude: coords.latitude,
    longitude: coords.longitude,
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
      const defaultAsking = listingType === 'rent' ? 25000 : 5000000;
      const safeAsking = Number.isFinite(numPrice) && numPrice >= 1 ? numPrice : defaultAsking;
      return api.estimatePrice({
        city,
        district,
        propertyType: type,
        listingType,
        area: Math.min(Math.max(numArea || 120, 11), 5000),
        bedrooms: Math.min(Math.max(beds, 0), 30),
        bathrooms: Math.min(Math.max(baths, 0), 30),
        finishing,
        askingPrice: safeAsking,
        amenities,
      });
    },
    onSuccess: (res) => setAiResult(res),
    onError: (e) => Alert.alert('AI Estimation Unavailable', errorMessage(e)),
  });

  const submit = () => {
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (trimmedTitle.length < 5 || trimmedTitle.length > 150) {
      return Alert.alert('Invalid title', 'Title must be between 5 and 150 characters.');
    }
    if (!city || !district) {
      return Alert.alert('Missing location', 'Please select a city and district.');
    }
    if (!Number.isFinite(numPrice) || numPrice < 1000 || numPrice > 1_000_000_000) {
      return Alert.alert('Invalid price', 'Enter a price between 1,000 and 1,000,000,000 EGP.');
    }
    if (!Number.isFinite(numArea) || numArea < 1 || numArea > 10000) {
      return Alert.alert('Invalid area', 'Enter an area between 1 and 10,000 m².');
    }
    if (trimmedDesc.length < 10 || trimmedDesc.length > 3000) {
      return Alert.alert('Invalid description', 'Description must be between 10 and 3,000 characters.');
    }
    save.mutate();
  };

  const toggleAmenity = (a: string) => setAmenities((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title={isEdit ? 'Edit Listing' : 'Add Listing'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Field label="Title" value={title} onChangeText={setTitle} placeholder="Luxury Apartment in New Cairo" autoCapitalize="words" />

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

          <Text style={[s.label, { marginTop: 14 }]}>Finishing</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {FINISHING_OPTIONS.map((f) => (
              <Chip key={f} label={f} active={finishing === f} onPress={() => setFinishing(f)} />
            ))}
          </View>

          <View style={{ height: 14 }} />
          <SelectField
            label="City / Governorate"
            icon="map-outline"
            value={city}
            options={cityOptions}
            onSelect={handleSelectCity}
            placeholder="Select City"
            modalTitle="Select Governorate"
          />
          <SelectField
            label="District / Compound"
            icon="location-outline"
            value={district}
            options={districtOptions}
            onSelect={handleSelectDistrict}
            placeholder="Select District"
            modalTitle="Select District or Compound"
          />

          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <StepperField label="Beds" value={beds} min={0} max={50} onChange={setBeds} />
            </View>
            <View style={{ flex: 1 }}>
              <StepperField label="Baths" value={baths} min={0} max={20} onChange={setBaths} />
            </View>
          </View>

          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Field label="Area (m²)" value={area} onChangeText={setArea} keyboardType="numeric" placeholder="180" />
            </View>
            <View style={{ flex: 1.5 }}>
              <Field
                label={listingType === 'rent' ? 'Rent / month (EGP)' : 'Price (EGP)'}
                value={price}
                onChangeText={setPrice}
                placeholder={listingType === 'rent' ? '25000' : '7500000'}
                keyboardType="numeric"
              />
            </View>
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

          <View style={s.photosHeader}>
            <Text style={[s.label, { marginTop: 14 }]}>Map Pin Location</Text>
            <TouchableOpacity
              disabled={locating}
              onPress={async () => {
                setLocating(true);
                try {
                  const gps = await getCurrentGpsCoords();
                  if (gps) {
                    setCoords(gps);
                    setPinCustomized(true);
                  }
                } finally {
                  setLocating(false);
                }
              }}
            >
              <Text style={s.gpsLink}>{locating ? 'Getting GPS...' : 'Use Current GPS'}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={s.mapCard} activeOpacity={0.85} onPress={() => setMapPickerOpen(true)}>
            <View style={s.mapIcon}>
              <Ionicons name="location" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.mapCardTitle}>{pinCustomized ? 'Custom Pin Selected' : `Default Pin: ${district}`}</Text>
              <Text style={s.mapCardSub}>
                {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)} · Tap to pick on map or edit
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>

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

      <LocationPickerModal
        visible={mapPickerOpen}
        latitude={coords.latitude}
        longitude={coords.longitude}
        onClose={() => setMapPickerOpen(false)}
        onConfirm={(next) => {
          setCoords(next);
          setPinCustomized(true);
          setMapPickerOpen(false);
        }}
      />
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
  mapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginBottom: 16,
  },
  mapIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapCardTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  mapCardSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  gpsLink: { fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 14 },
  thumb: { width: 76, height: 76, borderRadius: radius.md, backgroundColor: colors.surface },
  photosHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  clearAll: { fontSize: 13, fontWeight: '600', color: colors.danger },
  add: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary, backgroundColor: colors.primaryLight },
  remove: { position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
});
