import React, { useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Screen, Loading, EmptyState, ErrorState } from '../components/Common';
import Header from '../components/Header';
import PropertyCard from '../components/PropertyCard';
import { api, errorMessage } from '../api';
import { colors } from '../theme';
import { useNav } from '../navigation/types';

export default function SavedScreen() {
  const nav = useNav();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'properties' | 'searches'>('properties');

  const props = useQuery({ queryKey: ['saved'], queryFn: () => api.getSaved() });
  const searches = useQuery({ queryKey: ['savedSearches'], queryFn: () => api.getSavedSearches() });

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteSearch(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['savedSearches'] }),
    onError: (e) => Alert.alert('Could not delete', errorMessage(e)),
  });

  const active = tab === 'properties' ? props : searches;

  return (
    <Screen>
      <Header title="Saved Properties" hideBack />
      <View style={s.tabs}>
        {(['properties', 'searches'] as const).map((t) => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && { color: colors.primary }]}>{t === 'properties' ? 'Properties' : 'Searches'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {active.isLoading ? (
        <Loading />
      ) : active.error ? (
        <ErrorState message={errorMessage(active.error)} onRetry={() => active.refetch()} />
      ) : tab === 'properties' ? (
        <FlatList
          data={props.data}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PropertyCard property={item} variant="row" />}
          ListEmptyComponent={<EmptyState icon="heart-outline" title="No saved properties" subtitle="Tap the heart on a property to save it." />}
          refreshControl={<RefreshControl refreshing={props.isRefetching} onRefresh={() => props.refetch()} tintColor={colors.primary} />}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 24, flexGrow: 1 }}
        />
      ) : (
        <FlatList
          data={searches.data}
          keyExtractor={(x) => x.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={s.searchRow} onPress={() => nav.navigate('Results', { filters: item.filters, title: item.label })}>
              <Ionicons name="search" size={18} color={colors.primary} />
              <Text style={s.searchLabel} numberOfLines={1}>
                {item.label}
              </Text>
              <TouchableOpacity onPress={() => remove.mutate(item.id)} disabled={remove.isPending} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="trash-outline" size={20} color={colors.muted} />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<EmptyState icon="bookmark-outline" title="No saved searches" subtitle="Tap the bookmark on the results screen." />}
          refreshControl={<RefreshControl refreshing={searches.isRefetching} onRefresh={() => searches.refetch()} tintColor={colors.primary} />}
          contentContainerStyle={{ paddingTop: 8, flexGrow: 1 }}
        />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginHorizontal: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: colors.muted },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  searchLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
});
