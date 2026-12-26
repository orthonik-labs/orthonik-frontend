import { MoneyMovementPage } from '@/features/money/components/MoneyMovementForm';

export function TransfersPage() {
  return <MoneyMovementPage endpoint="/transfers" type="TRANSFER" title="Send Money" action="Transfer" intro="Send to another Orthonik user’s wallet in the same currency." needsRecipient />;
}
