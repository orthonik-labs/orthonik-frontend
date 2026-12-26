import { MoneyMovementPage } from '@/features/money/components/MoneyMovementForm';

export function TopUpPage() {
  return <MoneyMovementPage endpoint="/top-ups" type="TOP_UP" title="Top Up" action="Top up" intro="Add money from a simulated payment source. No card or bank is charged." />;
}
