/** ASSUMED params: currency, from, to, format (CSV|PDF). Response is the file itself. */
import { isAxiosError } from 'axios';
import { api } from '@/lib/api-client';
import type { Currency } from '@/types';

export interface StatementRequest {
  currency: Currency;
  from: string;
  to: string;
  format: 'CSV' | 'PDF';
}

export async function downloadStatement(request: StatementRequest): Promise<string> {
  try {
    const { data, headers } = await api.get<Blob>('/statements', { params: request, responseType: 'blob', timeout: 60_000 });
    const disposition = String(headers['content-disposition'] ?? '');
    const name =
      /filename="?([^";]+)"?/.exec(disposition)?.[1] ??
      `orthonik-${request.currency}-${request.from}-to-${request.to}.${request.format.toLowerCase()}`;
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return name;
  } catch (error) {
    // With responseType "blob", a JSON error body also arrives as a Blob.
    if (isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        /* not JSON: fall back to the status message */
      }
    }
    throw error;
  }
}
