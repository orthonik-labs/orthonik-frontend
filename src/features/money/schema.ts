import { z } from 'zod';
import { isValidAmount } from '@/lib/money';
import { CURRENCIES } from '@/types';

export const moneySchema = (needsRecipient: boolean) =>
  z.object({
    currency: z.enum(CURRENCIES),
    amount: z.string().trim().refine(isValidAmount, 'Enter an amount above 0 with up to 4 decimal places'),
    recipientEmail: needsRecipient
      ? z.string().trim().toLowerCase().pipe(z.email('Enter the recipient’s email address'))
      : z.string().optional(),
  });

export type MoneyFormValues = z.infer<ReturnType<typeof moneySchema>>;
