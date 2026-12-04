import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Screen } from '../components/Common';
import Header from '../components/Header';
import Chip from '../components/Chip';
import Button from '../components/Button';
import RangeSlider from '../components/RangeSlider';
import { api } from '../api';
import { useDebounced } from '../hooks';
import { colors, radius } from '../theme';
import { useNav } from '../navigation/types';
import { IconName } from '../icons';
import { ListingType, PROPERTY_TYPES, PropertyType, SearchFilters } from '../types';
import { formatEGP } from '../utils';

const PRICE_PRESETS: Record<ListingType, { min: number; max: number; step: number; initial: [number, number] }> = {
  sale: { min: 0, max: 20_000_000, step: 250_000, initial: [0, 20_000_000] },
  rent: { min: 0, max: 200_000, step: 2_500, initial: [0, 200_000] },
};

const TYPE_ICONS: Record<string, IconName> = {
  Apartment: 'business-outline',
  Villa: 'home-outline',
  Townhouse: 'storefront-outline',
  Duplex: 'layers-outline',
  Chalet: 'bonfire-outline',
  Penthouse: 'cube-outline',
  Studio: 'bed-outline',
};

export default function ExploreScreen() {
  const nav = useNav();
  const [query, setQuery] = useState('');
  const [listingType, setListingType] = useState<ListingType>('sale');
  const [propertyType, setPropertyType] = useState<PropertyType | undefined>(undefined);
  const [range, setRange] = useState<[number, number]>(PRICE_PRESETS.sale.initial);
  const [bedrooms, setBedrooms] = useState(0);

  const preset = PRICE_PRESETS[listingType];

  const switchListingType = (next: ListingType) => {
    setListingType(next);
    setRange(PRICE_PRESETS[next].initial);
  };

  const filters: SearchFilters = useMemo(
    () => ({
      query: query.trim() || undefined,
      listingType,
      propertyType,
      minPrice: range[0] > preset.min ? range[0] : undefined,
      maxPrice: range[1] < preset.max ? range[1] : undefined,
      bedrooms: bedrooms || undefined,
    }),
    [query, listingType, propertyType, range, preset, bedrooms],
  );

  const debounced = useDebounced(filters, 400);
  const { data } = useQuery({
    queryKey: ['count', debounced],
    queryFn: () => api.getProperties({ ...debounced, pageSize: 1 }),
  });

  return (
    <Screen>
      <Header title="Search" hideBack />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }} keyboardShouldPersistTaps="handled">
        <View style={s.searchBox}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cairo, Egypt"
            placeholderTextColor={colors.muted}
            style={s.searchInput}
            returnKeyType="search"
            onSubmitEditing={() => nav.navigate('Results', { filters })}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close" size={20} color={colors.text} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={s.row}>
          <Chip label="For Sale" icon="pricetag-outline" active={listingType === 'sale'} onPress={() => switchListingType('sale')} style={{ flex: 1 }} />
          <Chip label="For Rent" icon="key-outline" active={listingType === 'rent'} onPress={() => switchListingType('rent')} style={{ flex: 1 }} />
        </View>

        <Text style={s.section}>Property Type</Text>
        <View style={s.grid}>
          {PROPERTY_TYPES.map((t) => {
            const active = propertyType === t;
            return (
              <TouchableOpacity
                key={t}
                activeOpacity={0.85}
                onPress={() => setPropertyType(active ? undefined : t)}
                style={[s.typeBox, active && s.typeBoxActive]}
              >
                <Ionicons name={TYPE_ICONS[t]} size={24} color={active ? colors.primary : colors.text} />
                <Text style={[s.typeLabel, active && { color: colors.primary }]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={s.section}>{listingType === 'rent' ? 'Monthly Rent Range' : 'Price Range'}</Text>
        <RangeSlider min={preset.min} max={preset.max} step={preset.step} low={range[0]} high={range[1]} onChange={(l, h) => setRange([l, h])} />
        <Text style={s.rangeText}>
          {formatEGP(range[0])} – {formatEGP(range[1])}
          {range[1] >= preset.max ? '+' : ''}
        </Text>

        <Text style={s.section}>Bedrooms</Text>
        <View style={s.row}>
          {[0, 1, 2, 3, 4].map((n) => (
            <Chip key={n} label={n === 0 ? 'Any' : `${n}+`} active={bedrooms === n} onPress={() => setBedrooms(n)} style={{ paddingHorizontal: 18 }} />
          ))}
        </View>
      </ScrollView>

      <View style={s.footer}>
        <Button title={`Show Results${data ? ` (${data.total})` : ''}`} onPress={() => nav.navigate('Results', { filters })} />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, padding: 0 },
  row: { flexDirection: 'row', gap: 10, marginTop: 14 },
  section: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: 24, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeBox: {
    width: '31.5%',
    height: 76,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surface,
  },
  typeBoxActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  typeLabel: { fontSize: 12, fontWeight: '600', color: colors.text },
  rangeText: { fontSize: 12, color: colors.text, marginTop: 4 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: colors.bg },
});
