import { QueryClient } from '@tanstack/react-query';
import { toApiError } from './api-error';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retry only problems that can fix themselves; never 4xx.
      retry: (count, error) => {
        const { status } = toApiError(error);
        return count < 2 && (status === undefined || status >= 500);
      },
    },
    mutations: { retry: false },
  },
});
