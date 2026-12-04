import React from 'react';
import { FlatList, ImageBackground, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Screen, Loading, ErrorState } from '../components/Common';
import Avatar from '../components/Avatar';
import PropertyCard from '../components/PropertyCard';
import { api, errorMessage } from '../api';
import { useAuth } from '../store/auth';
import { colors, radius } from '../theme';
import { useNav } from '../navigation/types';
import { IconName } from '../icons';
import { SearchFilters } from '../types';

const CATEGORIES: { label: string; icon: IconName; filters: SearchFilters }[] = [
  { label: 'Buy', icon: 'home-outline', filters: { listingType: 'sale' } },
  { label: 'Rent', icon: 'key-outline', filters: { listingType: 'rent' } },
  { label: 'New Projects', icon: 'business-outline', filters: { category: 'new_projects' } },
  { label: 'Commercial', icon: 'storefront-outline', filters: { category: 'commercial' } },
];

export default function HomeScreen() {
  const nav = useNav();
  const user = useAuth((s) => s.user);
  const { data, isLoading, error, refetch, isRefetching } = useQuery({ queryKey: ['featured'], queryFn: () => api.getFeatured() });

  const header = (
    <View>
      <View style={s.top}>
        <View style={{ flex: 1 }}>
          <Text style={s.hello}>Good morning,</Text>
          <Text style={s.name} numberOfLines={1}>
            {user?.name ?? 'Guest'} 👋
          </Text>
        </View>
        <TouchableOpacity onPress={() => nav.navigate('Tabs', { screen: 'More' })}>
          <Avatar name={user?.name ?? '?'} uri={user?.avatar} size={44} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.9} style={s.search} onPress={() => nav.navigate('Tabs', { screen: 'Explore' })}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <Text style={s.searchText}>Search for location, property or area...</Text>
        <Ionicons name="options-outline" size={20} color={colors.text} />
      </TouchableOpacity>

      <View style={s.cats}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity key={c.label} style={s.cat} onPress={() => nav.navigate('Results', { filters: c.filters, title: c.label })}>
            <View style={s.catIcon}>
              <Ionicons name={c.icon} size={22} color={colors.primary} />
            </View>
            <Text style={s.catLabel}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.quickActions}>
        <TouchableOpacity style={s.quickBtn} onPress={() => nav.navigate('AddListing')}>
          <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
          <Text style={s.quickText}>Add Property</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.quickBtn, { backgroundColor: colors.primary }]} onPress={() => nav.navigate('Valuation')}>
          <Ionicons name="sparkles-outline" size={18} color={colors.white} />
          <Text style={[s.quickText, { color: colors.white }]}>AI Price Estimator</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.9} onPress={() => nav.navigate('Map')}>
        <ImageBackground
          source={{ uri: 'https://picsum.photos/seed/maskan-skyline/900/500' }}
          style={s.banner}
          imageStyle={{ borderRadius: radius.lg }}
        >
          <View style={s.bannerOverlay}>
            <Text style={s.bannerTitle}>Find Your{'\n'}Perfect Home</Text>
            <Text style={s.bannerSub}>Explore thousands of properties{'\n'}in the best locations</Text>
            <View style={s.bannerBtn}>
              <Ionicons name="arrow-forward" size={18} color={colors.primary} />
            </View>
          </View>
        </ImageBackground>
      </TouchableOpacity>

      <View style={s.sectionRow}>
        <Text style={s.section}>Featured Properties</Text>
        <TouchableOpacity onPress={() => nav.navigate('Results', { filters: {}, title: 'Featured Properties' })}>
          <Text style={s.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Screen>
      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(p) => p.id}
          numColumns={2}
          ListHeaderComponent={header}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
          renderItem={({ item }) => <PropertyCard property={item} />}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} tintColor={colors.primary} />}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12 },
  hello: { fontSize: 14, color: colors.text },
  name: { fontSize: 24, fontWeight: '800', color: colors.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchText: { flex: 1, color: colors.muted, fontSize: 13 },
  cats: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 18 },
  cat: { alignItems: 'center', width: '23%' },
  catIcon: {
    width: '100%',
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: { marginTop: 6, fontSize: 11, fontWeight: '600', color: colors.text },
  quickActions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 14 },
  quickBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  quickText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  banner: { height: 128, marginHorizontal: 16, marginTop: 16 },
  bannerOverlay: { flex: 1, borderRadius: radius.lg, backgroundColor: 'rgba(8, 25, 60, 0.55)', padding: 16, justifyContent: 'center' },
  bannerTitle: { color: colors.white, fontSize: 20, fontWeight: '800' },
  bannerSub: { color: 'rgba(255,255,255,0.9)', fontSize: 11, marginTop: 6 },
  bannerBtn: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 22, marginBottom: 12 },
  section: { fontSize: 18, fontWeight: '800', color: colors.text },
  seeAll: { color: colors.primary, fontWeight: '700', fontSize: 13 },
});
