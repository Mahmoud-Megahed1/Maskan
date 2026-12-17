import React, { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { Screen } from '../components/Common';
import Header from '../components/Header';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import StepperField from '../components/StepperField';
import Chip from '../components/Chip';
import Button from '../components/Button';
import { api, errorMessage } from '../api';
import { useLocations } from '../hooks';
import { colors, radius } from '../theme';
import {
  AMENITIES,
  DealRating,
  FINISHING_OPTIONS,
  FinishingType,
  ListingType,
  PROPERTY_TYPES,
  PropertyType,
  ValuationResult,
} from '../types';
import { formatEGP } from '../utils';

const DEAL_META: Record<DealRating, { label: string; color: string; bg: string }> = {
  good: { label: 'Good Deal (Below Market)', color: colors.primary, bg: colors.primaryLight },
  fair: { label: 'Fair Market Price', color: '#B45309', bg: '#FEF3C7' },
  bad: { label: 'Overpriced (Above Market)', color: colors.danger, bg: '#FEE2E2' },
};

export default function ValuationScreen() {
  const { data: cities } = useLocations();

  const [city, setCity] = useState('Cairo');
  const [district, setDistrict] = useState('New Cairo - El Lotus');
  const [listingType, setListingType] = useState<ListingType>('sale');
  const [propertyType, setPropertyType] = useState<PropertyType>('Apartment');
  const [finishing, setFinishing] = useState<FinishingType>('Lux');
  const [area, setArea] = useState('180');
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(2);
  const [askingPrice, setAskingPrice] = useState('7500000');
  const [amenities, setAmenities] = useState<string[]>(['Elevator', 'Security']);
  const [result, setResult] = useState<ValuationResult | null>(null);

  const cityOptions = useMemo(
    () => cities.map((c) => ({ value: c.nameEn, label: c.nameEn, subtitle: c.nameAr })),
    [cities],
  );

  const districtOptions = useMemo(() => {
    const found = cities.find((c) => c.nameEn === city) ?? cities[0];
    return (found?.districts ?? []).map((d) => ({
      value: d.nameEn,
      label: d.nameEn,
      subtitle: d.nameAr,
    }));
  }, [cities, city]);

  const handleSelectCity = (nextCity: string) => {
    setCity(nextCity);
    setResult(null);
    const found = cities.find((c) => c.nameEn === nextCity);
    setDistrict(found?.districts[0]?.nameEn ?? '');
  };

  const switchListingType = (next: ListingType) => {
    if (next === listingType) return;
    setListingType(next);
    setResult(null);
    if (next === 'rent' && askingPrice.trim() === '7500000') {
      setAskingPrice('30000');
    } else if (next === 'sale' && askingPrice.trim() === '30000') {
      setAskingPrice('7500000');
    }
  };

  const parsedArea = Number(area.replace(/,/g, ''));
  const parsedPrice = Number(askingPrice.replace(/,/g, ''));

  const run = useMutation({
    mutationFn: () =>
      api.estimatePrice({
        city,
        district,
        propertyType,
        listingType,
        area: parsedArea,
        bedrooms: beds,
        bathrooms: baths,
        finishing,
        askingPrice: parsedPrice,
        amenities,
      }),
    onSuccess: (res) => setResult(res),
    onError: (e) => Alert.alert('Valuation failed', errorMessage(e)),
  });

  const submit = () => {
    if (!city || !district) return Alert.alert('Missing location', 'Please select a city and district.');
    if (!Number.isFinite(parsedArea) || parsedArea < 15 || parsedArea > 5000) {
      return Alert.alert('Invalid area', 'Area must be between 15 and 5,000 m².');
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1 || parsedPrice > 1_000_000_000) {
      return Alert.alert('Invalid asking price', 'Enter a valid asking price (1 to 1,000,000,000 EGP).');
    }
    run.mutate();
  };

  const toggleAmenity = (a: string) => setAmenities((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));
  const deal = result ? DEAL_META[result.dealRating] : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title="AI Price Estimator" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={s.banner}>
            <Ionicons name="sparkles" size={20} color={colors.primary} />
            <Text style={s.bannerText}>Powered by Maskan AI trained on 39,000+ Egyptian properties.</Text>
          </View>

          <Text style={s.label}>Listing type</Text>
          <View style={s.row}>
            <Chip label="For Sale" active={listingType === 'sale'} onPress={() => switchListingType('sale')} style={{ flex: 1 }} />
            <Chip label="For Rent" active={listingType === 'rent'} onPress={() => switchListingType('rent')} style={{ flex: 1 }} />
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
            onSelect={(d) => {
              setDistrict(d);
              setResult(null);
            }}
            placeholder="Select District"
            modalTitle="Select District or Compound"
          />

          <Text style={s.label}>Property type</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {PROPERTY_TYPES.map((t) => (
              <Chip key={t} label={t} active={propertyType === t} onPress={() => setPropertyType(t)} />
            ))}
          </View>

          <Text style={[s.label, { marginTop: 14 }]}>Finishing</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {FINISHING_OPTIONS.map((f) => (
              <Chip key={f} label={f} active={finishing === f} onPress={() => setFinishing(f)} />
            ))}
          </View>

          <View style={[s.row, { marginTop: 14 }]}>
            <View style={{ flex: 1 }}>
              <StepperField label="Beds" value={beds} min={0} max={30} onChange={setBeds} />
            </View>
            <View style={{ flex: 1 }}>
              <StepperField label="Baths" value={baths} min={0} max={30} onChange={setBaths} />
            </View>
          </View>

          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Field label="Area (m²)" value={area} onChangeText={setArea} keyboardType="numeric" placeholder="180" />
            </View>
            <View style={{ flex: 1.5 }}>
              <Field
                label={listingType === 'rent' ? 'Asking rent (EGP)' : 'Asking price (EGP)'}
                value={askingPrice}
                onChangeText={setAskingPrice}
                keyboardType="numeric"
                placeholder={listingType === 'rent' ? '30000' : '7500000'}
              />
            </View>
          </View>

          <Text style={s.label}>Amenities</Text>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            {AMENITIES.map((a) => (
              <Chip key={a} label={a} active={amenities.includes(a)} onPress={() => toggleAmenity(a)} />
            ))}
          </View>

          <Button title="Calculate Fair Price" onPress={submit} loading={run.isPending} style={{ marginTop: 22 }} />

          {result && deal && (
            <View style={s.resultCard}>
              <View style={[s.dealBadge, { backgroundColor: deal.bg }]}>
                <Text style={[s.dealText, { color: deal.color }]}>{deal.label}</Text>
              </View>
              <Text style={s.resultLabel}>Estimated Fair Price</Text>
              <Text style={s.resultPrice}>
                {formatEGP(result.estimatedFairPrice)}
                {listingType === 'rent' ? ' / month' : ''}
              </Text>
              <View style={s.metricsRow}>
                <Text style={s.metric}>{formatEGP(result.pricePerSqm)} / m²</Text>
                <Text style={s.metric}>Confidence: {Math.round(result.confidenceScore * 100)}%</Text>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryLight,
    padding: 12,
    borderRadius: radius.md,
    marginBottom: 16,
  },
  bannerText: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.primaryDark },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10 },
  resultCard: {
    marginTop: 20,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dealBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, marginBottom: 10 },
  dealText: { fontSize: 12, fontWeight: '800' },
  resultLabel: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  resultPrice: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 4 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  metric: { fontSize: 12, fontWeight: '700', color: colors.muted },
});
