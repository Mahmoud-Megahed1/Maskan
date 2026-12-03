import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { Screen } from '../components/Common';
import Header from '../components/Header';
import Field from '../components/Field';
import Chip from '../components/Chip';
import Button from '../components/Button';
import { api, errorMessage } from '../api';
import { colors, radius } from '../theme';
import { AMENITIES, DealRating, FinishingType, ListingType, PROPERTY_TYPES, PropertyType, ValuationResult } from '../types';
import { formatEGP } from '../utils';

const FINISHING_OPTIONS: FinishingType[] = ['Core', 'Semi', 'Lux', 'Ultra Lux'];

const DEAL_META: Record<DealRating, { label: string; color: string; bg: string }> = {
  good: { label: 'Good Deal (Below Market)', color: colors.primary, bg: colors.primaryLight },
  fair: { label: 'Fair Market Price', color: '#B45309', bg: '#FEF3C7' },
  bad: { label: 'Overpriced (Above Market)', color: colors.danger, bg: '#FEE2E2' },
};

export default function ValuationScreen() {
  const [city, setCity] = useState('Cairo');
  const [district, setDistrict] = useState('New Cairo - El Lotus');
  const [listingType, setListingType] = useState<ListingType>('sale');
  const [propertyType, setPropertyType] = useState<PropertyType>('Apartment');
  const [finishing, setFinishing] = useState<FinishingType>('Lux');
  const [area, setArea] = useState('180');
  const [beds, setBeds] = useState('3');
  const [baths, setBaths] = useState('2');
  const [askingPrice, setAskingPrice] = useState('7500000');
  const [amenities, setAmenities] = useState<string[]>(['Elevator', 'Security']);
  const [result, setResult] = useState<ValuationResult | null>(null);

  const run = useMutation({
    mutationFn: () =>
      api.estimatePrice({
        city: city.trim() || 'Cairo',
        district: district.trim() || 'New Cairo - El Lotus',
        propertyType,
        listingType,
        area: Number(area),
        bedrooms: Number(beds) || 0,
        bathrooms: Number(baths) || 0,
        finishing,
        askingPrice: Number(askingPrice) || 1,
        amenities,
      }),
    onSuccess: (res) => setResult(res),
    onError: (e) => Alert.alert('Valuation failed', errorMessage(e)),
  });

  const submit = () => {
    if (!district.trim()) return Alert.alert('Missing district', 'Enter a district or neighborhood.');
    if (!(Number(area) >= 15)) return Alert.alert('Invalid area', 'Area must be at least 15 m².');
    run.mutate();
  };

  const toggleAmenity = (a: string) => setAmenities((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));
  const deal = result ? DEAL_META[result.dealRating] : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title="AI Price Estimator" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={s.banner}>
            <Ionicons name="sparkles" size={20} color={colors.primary} />
            <Text style={s.bannerText}>Powered by Maskan AI trained on 39,000+ Egyptian properties.</Text>
          </View>

          <Text style={s.label}>Listing type</Text>
          <View style={s.row}>
            <Chip label="For Sale" active={listingType === 'sale'} onPress={() => setListingType('sale')} style={{ flex: 1 }} />
            <Chip label="For Rent" active={listingType === 'rent'} onPress={() => setListingType('rent')} style={{ flex: 1 }} />
          </View>

          <View style={{ height: 14 }} />
          <View style={s.row}>
            <View style={{ flex: 1 }}><Field label="City" value={city} onChangeText={setCity} placeholder="Cairo" /></View>
            <View style={{ flex: 1.4 }}><Field label="District" value={district} onChangeText={setDistrict} placeholder="New Cairo - El Lotus" /></View>
          </View>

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
            <View style={{ flex: 1 }}><Field label="Area m²" value={area} onChangeText={setArea} keyboardType="numeric" /></View>
            <View style={{ flex: 1 }}><Field label="Beds" value={beds} onChangeText={setBeds} keyboardType="numeric" /></View>
            <View style={{ flex: 1 }}><Field label="Baths" value={baths} onChangeText={setBaths} keyboardType="numeric" /></View>
          </View>

          <Field
            label={listingType === 'rent' ? 'Asking monthly rent (EGP)' : 'Asking price (EGP)'}
            value={askingPrice}
            onChangeText={setAskingPrice}
            keyboardType="numeric"
            placeholder="7500000"
          />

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
