import React from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen, Loading, EmptyState, ErrorState } from '../components/Common';
import Header from '../components/Header';
import PropertyCard from '../components/PropertyCard';
import { api, errorMessage } from '../api';
import { colors } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { filtersLabel } from '../utils';

type Props = NativeStackScreenProps<RootStackParamList, 'Results'>;
const PAGE_SIZE = 10;

export default function ResultsScreen({ route, navigation }: Props) {
  const { filters, title } = route.params;
  const qc = useQueryClient();

  const { data, isLoading, error, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['properties', filters],
      initialPageParam: 1,
      queryFn: ({ pageParam }) => api.getProperties({ ...filters, page: pageParam, pageSize: PAGE_SIZE }),
      getNextPageParam: (lastPage, allPages) => {
        if (lastPage.items.length === 0) return undefined;
        const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
        return loaded < lastPage.total ? allPages.length + 1 : undefined;
      },
    });

  const allItems = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total;

  const save = useMutation({
    mutationFn: () => api.saveSearch(filtersLabel(filters), filters),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['savedSearches'] });
      Alert.alert('Search saved', 'You can find it in Saved > Searches.');
    },
    onError: (e) => Alert.alert('Could not save search', errorMessage(e)),
  });

  const right = (
    <>
      <TouchableOpacity onPress={() => save.mutate()} disabled={save.isPending} style={{ marginRight: 16 }}>
        <Ionicons name="bookmark-outline" size={22} color={colors.text} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Map', { filters })}>
        <Ionicons name="map-outline" size={22} color={colors.text} />
      </TouchableOpacity>
    </>
  );

  return (
    <Screen>
      <Header title={title ?? `Results${total !== undefined ? ` (${total})` : ''}`} right={right} />
      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <FlatList
          data={allItems}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PropertyCard property={item} variant="row" />}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={{ marginVertical: 16 }} color={colors.primary} /> : null}
          ListEmptyComponent={<EmptyState title="No properties found" subtitle="Try changing your filters." />}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} tintColor={colors.primary} />}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: 24, flexGrow: 1 }}
        />
      )}
    </Screen>
  );
}
