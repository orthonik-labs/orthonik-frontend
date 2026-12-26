import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { errorMessage } from '../../lib/errors'
import { services } from '../../services'

export const useWallets = () => useQuery({ queryKey: ['wallets'], queryFn: () => services.wallets.list() })
export const useWallet = (id: string) => useQuery({ queryKey: ['wallets', id], queryFn: () => services.wallets.get(id) })

export function useCreateWallet() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: services.wallets.create,
    onSuccess: async (wallet) => {
      await client.invalidateQueries({ queryKey: ['wallets'] })
      toast.success(`${wallet.currency} wallet opened`)
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
