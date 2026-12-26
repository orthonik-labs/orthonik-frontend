/** ASSUMED request: { currency, amount, recipientEmail? } plus Idempotency-Key. */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { completeOperation, keyFor } from '@/lib/idempotency';
import type { Currency, Transaction } from '@/types';

export type Endpoint = '/transfers' | '/top-ups' | '/withdrawals';

export interface MoneyRequest {
  currency: Currency;
  amount: string;
  recipientEmail?: string;
}

export const operationId = (endpoint: Endpoint, r: MoneyRequest) =>
  JSON.stringify([endpoint, r.currency, r.amount, r.recipientEmail ?? null]);

export function useMoneyMovement(endpoint: Endpoint) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (request: MoneyRequest) => {
      const operation = operationId(endpoint, request);
      const { data } = await api.post<Transaction>(endpoint, request, {
        headers: { 'Idempotency-Key': keyFor(operation) },
      });
      completeOperation(operation);
      return data;
    },
    // Also after errors: a timeout may still have moved money on the server.
    onSettled: () =>
      Promise.all(['wallets', 'transactions', 'limits'].map((key) => client.invalidateQueries({ queryKey: [key] }))),
  });
}
