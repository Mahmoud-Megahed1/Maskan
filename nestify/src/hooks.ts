import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { Property } from './types';

export function useDebounced<T>(value: T, delay = 400): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export function useToggleSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Property) => api.toggleSave(p.id, !p.isSaved),
    onSuccess: () => {
      ['featured', 'properties', 'property', 'saved', 'mine', 'count'].forEach((key) =>
        qc.invalidateQueries({ queryKey: [key] }),
      );
    },
  });
}
