# Page → file map

Paths are under `src/`. Route table: `app/router.tsx`. Data always flows: page → hook → `services/contract.ts` → `services/mock/service.ts` (now) or `services/http.ts` (later). Types are in `types/index.ts`. Styles are in `styles/globals.css` plus Tailwind classes in each file.

| Route | Page component | Main / shared components | Hooks | Service calls | Types |
|---|---|---|---|---|---|
| `/` | `features/landing/LandingPage.tsx` | `FeatureCards`, `DashboardPreview`, `DemoDialog`, `Logo`, `Button`, `Dialog` | `useAuth` | none | none |
| `/login` | `features/auth/AuthPages.tsx` `LoginPage` | `AuthLayout`, `TextInput`, `AlertBanner` | `useAuth` | `auth.login` | `LoginInput`, `User` |
| `/register` | same file `RegisterPage` | same | React Hook Form | `auth.register` | `RegisterInput` |
| `/dashboard` | `features/dashboard/DashboardPage.tsx` | `BalanceCard`, `TransactionList`, `DailyLimitIndicator`, `MoneyAmount`, `BankArt` | `useWallets`, `useTransactions`, `useLimits` | `wallets.list`, `transactions.list`, `limits.list` | `Wallet`, `Transaction`, `Limit` |
| `/wallets` | `features/wallets/WalletsPage.tsx` | `WalletGrid`, `WalletCard`, `AddWalletCard` | `useWallets`, `useCreateWallet` (`wallets/hooks.ts`) | `wallets.list`, `wallets.create` | `Wallet`, `Currency` |
| `/wallets/:id` | `features/wallets/WalletDetailPage.tsx` | `TransactionList`, `MoneyAmount` | `useWallet`, `useQuery` | `wallets.get`, `transactions.list` | `Wallet`, `Transaction` |
| `/transfers` | `features/transfers/TransferPage.tsx` | `features/money/MoneyForm.tsx` | `useIdempotentMutation`, `useWallets` | `money.transfer` | `TransferInput` |
| `/top-ups` | `features/top-ups/TopUpPage.tsx` | `MoneyForm` | same | `money.topUp` | `AmountInput` |
| `/withdrawals` | `features/withdrawals/WithdrawalPage.tsx` | `MoneyForm` | same | `money.withdraw` | `AmountInput` |
| `/transactions` | `features/transactions/TransactionsPage.tsx` | `Table` (same file), `TransactionList` on mobile | `useTransactions` | `transactions.list` | `TransactionFilters`, `Page` |
| `/limits` | `features/limits/LimitsPage.tsx` | `DailyLimitIndicator` | `useLimits` | `limits.list` | `Limit` |
| `/statements` | `features/statements/StatementsPage.tsx` | `Select`, `TextInput`, `Button` | `useMutation` | `statements.download` | `StatementInput`, `FileResult` |
| `/settings` | `features/settings/SettingsPage.tsx` | `Dialog`, `Button` | `useAuth` | mock controls only | `User` |

Every signed-in page is wrapped by `components/layout/AppLayout.tsx` (sidebar, header, `PageHeader`).

## Where to change things

| Change | File |
|---|---|
| Colour palette, fonts, radii | `styles/globals.css`, `@theme` block |
| Font files loaded | `main.tsx` imports |
| Button styles | `styles/globals.css` `.btn*`; variants in `components/ui/index.tsx` |
| Card styles | `styles/globals.css` `.card*` |
| Sidebar links | `components/layout/AppLayout.tsx` `NAV_GROUPS` (and `PAGE_NAMES` for the breadcrumb) |
| Feature card text, colour, art | `features/landing/FeatureCards.tsx` `FEATURES`, `Art` |
| Hover expansion | `styles/globals.css` `.feature-card`: `flex-grow: 1.25` (about 18% wider), 300ms |
| Logo | `components/layout/Brand.tsx` and `public/favicon.svg` |
| Building illustration | `Brand.tsx` `BankArt` |
| Error messages | `lib/errors.ts` |
| Money formatting | `lib/money.ts` |
| Demo data and limits | `services/mock/db.ts` |

## Common tasks

**Add a page:** create `features/<name>/<Name>Page.tsx`; add the route in `app/router.tsx`; add it to `NAV_GROUPS` and `PAGE_NAMES`.

**Add an endpoint:** add the method to `services/contract.ts`; implement it in `services/mock/service.ts` and `services/http.ts`; add types in `types/index.ts`; add a hook in the feature folder. TypeScript reports any adapter you miss.

**Add a currency:** `CURRENCIES` in `types/index.ts`, `SYMBOL` in `lib/money.ts`, `LIMITS` in `mock/db.ts`; check wallet card colours.

**Change one money form only:** its page file sets the text. Changes in `MoneyForm.tsx` affect all three.
