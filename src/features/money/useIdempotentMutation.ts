import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { isRetryable } from '../../lib/errors'
import { newId } from '../../lib/utils'
import type { Transaction } from '../../types'

/**
 * One key per logical operation. It is kept while the outcome is unknown
 * (network/server error) so "Retry" cannot move money twice.
 */
export function useIdempotentMutation<T>(send: (input: T, key: string) => Promise<Transaction>) {
  const client = useQueryClient()
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null)
  const busy = useRef(false)

  const mutation = useMutation({
    retry: false,
    mutationFn: (input: T) => {
      const fingerprint = JSON.stringify(input)
      if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, key: newId() }
      return send(input, attempt.current.key)
    },
    onSuccess: () => { attempt.current = null },
    onError: (error) => { if (!isRetryable(error)) attempt.current = null },
    onSettled: () => {
      busy.current = false
      // Refetch instead of editing balances locally.
      for (const key of ['wallets', 'transactions', 'limits']) void client.invalidateQueries({ queryKey: [key] })
    },
  })

  return {
    ...mutation,
    submit(input: T) {
      if (busy.current) return // blocks a double click before React re-renders
      busy.current = true
      mutation.mutate(input)
    },
  }
}
