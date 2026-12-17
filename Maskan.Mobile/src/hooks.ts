import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errorMessage } from './api';
import { FALLBACK_CITIES } from './data/locations';
import { CityOption, Property, PropertyPage } from './types';

export function useLocations() {
  return useQuery<CityOption[]>({
    queryKey: ['locations'],
    queryFn: () => api.getLocations(),
    initialData: FALLBACK_CITIES,
    staleTime: 1000 * 60 * 30,
  });
}

export function useDebounced<T>(value: T, delay = 400): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

const PROPERTY_QUERY_KEYS = ['featured', 'properties', 'property', 'saved', 'mine', 'count'] as const;

export function invalidatePropertyQueries(qc: QueryClient) {
  PROPERTY_QUERY_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: [key] }));
}

function patchSavedState(old: unknown, propertyId: string, nextSaved: boolean): unknown {
  if (!old || typeof old !== 'object') return old;
  if (Array.isArray(old)) {
    return (old as Property[]).map((item) => (item?.id === propertyId ? { ...item, isSaved: nextSaved } : item));
  }
  const obj = old as Record<string, unknown>;
  if (typeof obj.id === 'string' && obj.id === propertyId && 'title' in obj) {
    return { ...obj, isSaved: nextSaved };
  }
  if (Array.isArray(obj.items)) {
    return {
      ...obj,
      items: (obj.items as Property[]).map((item) => (item?.id === propertyId ? { ...item, isSaved: nextSaved } : item)),
    };
  }
  if (Array.isArray(obj.pages)) {
    return {
      ...obj,
      pages: (obj.pages as PropertyPage[]).map((page) => ({
        ...page,
        items: page.items.map((item) => (item.id === propertyId ? { ...item, isSaved: nextSaved } : item)),
      })),
    };
  }
  return old;
}

export function useToggleSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Property) => api.toggleSave(p.id, !p.isSaved),
    onMutate: async (p) => {
      await qc.cancelQueries({ queryKey: ['featured'] });
      await qc.cancelQueries({ queryKey: ['properties'] });
      await qc.cancelQueries({ queryKey: ['property', p.id] });
      await qc.cancelQueries({ queryKey: ['saved'] });
      await qc.cancelQueries({ queryKey: ['mine'] });

      const snapshots = [
        ...qc.getQueriesData({ queryKey: ['featured'] }),
        ...qc.getQueriesData({ queryKey: ['properties'] }),
        ...qc.getQueriesData({ queryKey: ['property', p.id] }),
        ...qc.getQueriesData({ queryKey: ['saved'] }),
        ...qc.getQueriesData({ queryKey: ['mine'] }),
      ];

      const nextSaved = !p.isSaved;
      for (const [key] of snapshots) {
        qc.setQueryData(key, (old) => patchSavedState(old, p.id, nextSaved));
      }
      return { snapshots };
    },
    onError: (err, _p, context) => {
      if (context?.snapshots) {
        for (const [key, data] of context.snapshots) {
          qc.setQueryData(key, data);
        }
      }
      Alert.alert('Could not update favorites', errorMessage(err));
    },
    onSettled: () => {
      invalidatePropertyQueries(qc);
    },
  });
}
