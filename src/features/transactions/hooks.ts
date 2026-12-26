import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { services } from '../../services'
import type { TransactionFilters } from '../../types'

export const useTransactions = (filters: TransactionFilters) =>
  useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => services.transactions.list(filters),
    placeholderData: keepPreviousData,
  })
