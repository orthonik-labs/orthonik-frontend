/** ASSUMED query names (from, to, type, status, currency, page, size) and page shape. */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Currency, Page, Transaction, TransactionStatus, TransactionType } from '@/types';

export interface TransactionQuery {
  from?: string;
  to?: string;
  type?: TransactionType;
  status?: TransactionStatus;
  currency?: Currency;
  page: number;
  size: number;
}

interface PageDto {
  content: Transaction[];
  page: number;
  totalPages: number;
  totalElements: number;
}

async function fetchTransactions(params: TransactionQuery): Promise<Page<Transaction>> {
  const { data } = await api.get<PageDto>('/transactions', { params });
  return { items: data.content, page: data.page, totalPages: data.totalPages, totalItems: data.totalElements };
}

export function useTransactions(query: TransactionQuery) {
  return useQuery({
    queryKey: ['transactions', query],
    queryFn: () => fetchTransactions(query),
    placeholderData: keepPreviousData,
  });
}
