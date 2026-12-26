/** ASSUMED: GET /limits returns a flat array of Limit. */
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Limit } from '@/types';

export function useLimits() {
  return useQuery({
    queryKey: ['limits'],
    queryFn: async () => (await api.get<Limit[]>('/limits')).data,
  });
}
