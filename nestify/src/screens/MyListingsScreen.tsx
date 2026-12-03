import React from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Screen, Loading, EmptyState, ErrorState } from '../components/Common';
import Header from '../components/Header';
import PropertyCard from '../components/PropertyCard';
import { api, errorMessage } from '../api';
import { colors, radius } from '../theme';
import { useNav } from '../navigation/types';
import { Property } from '../types';

export default function MyListingsScreen() {
  const nav = useNav();
  const qc = useQueryClient();
  const { data, isLoading, error, refetch, isRefetching } = useQuery({ queryKey: ['mine'], queryFn: () => api.getMine() });

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteListing(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mine'] });
      qc.invalidateQueries({ queryKey: ['featured'] });
      qc.invalidateQueries({ queryKey: ['properties'] });
      qc.invalidateQueries({ queryKey: ['saved'] });
    },
    onError: (e) => Alert.alert('Could not delete listing', errorMessage(e)),
  });

  const confirmDelete = (p: Property) =>
    Alert.alert('Delete listing', `Delete "${p.title}"? This action cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove.mutate(p.id) },
    ]);

  return (
    <Screen>
      <Header
        title="My Listings"
        right={
          <TouchableOpacity onPress={() => nav.navigate('AddListing')}>
            <Ionicons name="add-circle" size={30} color={colors.primary} />
          </TouchableOpacity>
        }
      />
      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => (
            <View style={s.itemWrap}>
              <PropertyCard property={item} variant="row" />
              <View style={s.actions}>
                <TouchableOpacity style={s.actionBtn} onPress={() => nav.navigate('AddListing', { property: item })}>
                  <Ionicons name="create-outline" size={16} color={colors.primary} />
                  <Text style={[s.actionText, { color: colors.primary }]}>Edit</Text>
                </TouchableOpacity>
                <View style={s.divider} />
                <TouchableOpacity style={s.actionBtn} onPress={() => confirmDelete(item)} disabled={remove.isPending}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  <Text style={[s.actionText, { color: colors.danger }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={<EmptyState title="No listings yet" subtitle="Tap + to add your first property." />}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} tintColor={colors.primary} />}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: 24, flexGrow: 1 }}
        />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  itemWrap: { marginBottom: 4 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: -6,
    marginBottom: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9 },
  actionText: { fontSize: 13, fontWeight: '700' },
  divider: { width: 1, height: 18, backgroundColor: colors.border },
});
