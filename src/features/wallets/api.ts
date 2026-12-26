/** ASSUMED shapes. GET /wallets is taken to be a Spring-style page. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import { toApiError } from '@/lib/api-error';
import type { Currency, Wallet } from '@/types';

export function useWallets() {
  return useQuery({
    queryKey: ['wallets'],
    // One wallet per currency, so a single small page holds them all.
    queryFn: async () => (await api.get<{ content: Wallet[] }>('/wallets', { params: { page: 0, size: 10 } })).data.content,
  });
}

export function useWallet(id: string) {
  return useQuery({
    queryKey: ['wallets', id],
    queryFn: async () => (await api.get<Wallet>(`/wallets/${encodeURIComponent(id)}`)).data,
  });
}

export function useOpenWallet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (currency: Currency) => (await api.post<Wallet>('/wallets', { currency })).data,
    onSuccess: (_, currency) => {
      toast.success(`${currency} wallet opened`);
      return client.invalidateQueries({ queryKey: ['wallets'] });
    },
    onError: (error) => toast.error(toApiError(error).message),
  });
}
