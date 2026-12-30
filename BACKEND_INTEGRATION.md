# Backend integration

## Status: integrated (2026-12-28)

Auth, wallets, money movement, limits, history and statements call the Spring Boot backend. Checked by hand against a local backend. The mock in `services/mock` is still available.

## Run

Frontend `.env`:

```
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

`VITE_DATA_SOURCE=mock` switches back to demo data. Restart Vite after any change.

- With the absolute URL above, the browser calls the backend directly and CORS applies.
- With `VITE_API_BASE_URL=/api/v1`, requests go through the Vite proxy to port 8080.

## Where the code is

| File | Purpose |
|---|---|
| `services/http.ts` | Combines the adapters below |
| `services/auth.http.ts` | Auth |
| `services/wallet.http.ts` | Wallets |
| `services/transaction.http.ts` | Money movement, limits, history, statements |
| `lib/api.ts` | Axios client, token refresh, error mapping |
| `lib/errors.ts` | Error messages and retry rules |

## Endpoints

All paths are under `/api/v1`.

| Method and path | Request | Success |
|---|---|---|
| POST `/auth/register` | `email, password, fullName` | 201, user. Does not log in |
| POST `/auth/login` | `email, password` | 200, `accessToken, tokenType, expiresIn` + refresh cookie |
| POST `/auth/refresh` | cookie | 200, same as login + new cookie |
| POST `/auth/logout` | cookie | 204 |
| GET `/auth/me` | bearer | `id, email, fullName, role, status, createdAt` |
| POST `/wallets` | `currency` | 201, wallet |
| GET `/wallets` | `page, size, sort` | page of wallets |
| GET `/wallets/{id}` | | `id, currency, balance, status, createdAt, updatedAt` |
| POST `/top-ups` | `walletId, amount` | 201, transaction |
| POST `/withdrawals` | `walletId, amount` | 201, transaction |
| POST `/transfers` | `sourceWalletId, destinationWalletId, amount` | 201, transaction |
| GET `/limits` | | `resetsAt, limits[]` |
| GET `/transactions` | `page, size, type, status, currency, from, to` | page of history items |
| GET `/statements` | `from, to, currency, format` (all required) | CSV or PDF file |

- **Page:** `content, page, size, totalElements, totalPages`. `page` starts at 0 and size is capped at 100.
- **Transaction:** `id, type, status, amount, currency, reference, createdAt`.
- **History item:** the transaction fields plus `description, direction, counterparty {fullName, email}`. `counterparty` is null for top-ups and withdrawals.
- **Limit:** `currency, type, perTransaction, dailyLimit, usedToday, remainingToday`.
- **Money** is sent and received as decimal strings.
- **Money-moving requests** need an `Idempotency-Key` header of 1 to 100 characters.

## Mapping to frontend types

| Backend | Frontend |
|---|---|
| `TOPUP` | `TOP_UP` |
| `CREDIT` / `DEBIT` | `IN` / `OUT` |
| `dailyLimit`, `usedToday`, `remainingToday` | `daily`, `used`, `remaining` |
| `totalElements` | `totalItems` |

Top-up, withdrawal and transfer responses have no wallet or direction, so the adapter takes them from the request. History has no `walletId`.

## Sessions

- The access token lasts 15 minutes and is kept in memory only.
- The refresh token is an HttpOnly, Secure, `SameSite=Strict` cookie on `/api/v1/auth`. It rotates on every use; reuse revokes the session.
- A 401 triggers one refresh and one retry. Refresh and logout run one at a time across tabs.

## Errors

Shape: `timestamp, status, code, message, path, details?` where `details` is `[{field, message}]`.

| Status | Codes |
|---|---|
| 400 | `VALIDATION_FAILED`, `MALFORMED_REQUEST`, `PASSWORD_TOO_LONG`, `INVALID_IDEMPOTENCY_KEY` |
| 401 | `INVALID_CREDENTIALS`, `INVALID_REFRESH_TOKEN`, `UNAUTHORIZED` |
| 403 | `FORBIDDEN`, `USER_NOT_ACTIVE` |
| 404 | `WALLET_NOT_FOUND` |
| 409 | `EMAIL_ALREADY_EXISTS`, `WALLET_ALREADY_EXISTS`, `IDEMPOTENCY_KEY_REUSED`, `REQUEST_IN_PROGRESS`, `RESOURCE_BUSY` |
| 422 | `INSUFFICIENT_FUNDS`, `WALLET_NOT_ACTIVE`, `CURRENCY_MISMATCH`, `SAME_WALLET_TRANSFER`, `UNSUPPORTED_CURRENCY`, `RECIPIENT_NOT_ACTIVE`, `PER_TRANSACTION_LIMIT_EXCEEDED`, `DAILY_LIMIT_EXCEEDED`, `STATEMENT_TOO_LARGE` |
| 500 | `INTERNAL_ERROR` (shown as `SERVER_ERROR`) |

The same idempotency key is reused after network errors, 5xx, `RESOURCE_BUSY` and `REQUEST_IN_PROGRESS`.

## Dates and limits

- History and statement dates are `yyyy-MM-dd`, inclusive, in Asia/Dhaka.
- Daily limits reset at midnight Asia/Dhaka.
- A statement covers at most 366 days. PDFs are capped at 5,000 rows.

## CORS and cookies

`CorsConfig` in the backend allows `http://localhost:5173` by default. Set `app.security.cors.allowed-origins` (comma-separated) for other origins. If the frontend and backend are deployed on different sites, the `SameSite=Strict` cookie will not be sent.

## Not done yet

- Wallet screens do not show frozen or closed status.
- History does not show the counterparty, although the data is available.
- The idempotency key is held in memory. After a reload during an unknown outcome, check history before sending again.