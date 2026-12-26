import { format } from 'date-fns'
import type { TxType } from '../types'

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

export const formatDate = (iso: string) => format(new Date(iso), 'd MMM yyyy, h:mm a')
export const toDateInput = (date: Date) => format(date, 'yyyy-MM-dd')

export const TYPE_LABEL: Record<TxType, string> = { TOP_UP: 'Top-up', WITHDRAWAL: 'Withdrawal', TRANSFER: 'Transfer' }

/** UUID v4 that also works on plain-http LAN addresses, where randomUUID is missing. */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function saveFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
