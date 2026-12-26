# Backend integration

## Status: no endpoint is integrated

The app runs on `services/mock`. `services/http.ts` is a stub that throws `NOT_INTEGRATED`. No backend source or OpenAPI file was available, only the backend README.

## Verified from the backend README

- Base path `/api/v1` (default `http://localhost:8080/api/v1`), Spring Boot + PostgreSQL.
- Access token is a short-lived JWT (15 minutes). Refresh token is a rotating HttpOnly cookie; reusing an old one revokes the session.
- Money-moving routes require an `Idempotency-Key` header. A rejected request can be retried with the same key.
- One wallet per currency (BDT, USD). `GET /wallets` is paginated.
- Amounts are JSON strings (`NUMERIC(19,4)`).
- Errors share one JSON format with a stable `code`, e.g. `INSUFFICIENT_FUNDS`, `DAILY_LIMIT_EXCEEDED`.
- Transfers go to another user's wallet of the same currency.
- History filters: date, type, status, currency. Statements: CSV or PDF, one currency and period.
- `GET /transactions/{id}` does not exist.

## Endpoints

Request fields below are **assumptions** used by the mock. None is verified.

| Method and path | Auth | Extra header | Assumed request | Assumed result |
|---|---|---|---|---|
| POST `/auth/register` | no | | `fullName, email, password` | none used |
| POST `/auth/login` | no | | `email, password` | access token + refresh cookie |
| POST `/auth/refresh` | cookie | | none | access token + new cookie |
| POST `/auth/logout` | cookie/bearer unknown | | none | none used |
| GET `/auth/me` | bearer | | | `User {id, fullName, email}` |
| POST `/wallets` | bearer | | `currency` | `Wallet` |
| GET `/wallets` | bearer | | page params unknown | `Wallet {id, currency, balance}[]` |
| GET `/wallets/{id}` | bearer | | | `Wallet` |
| POST `/top-ups` | bearer | `Idempotency-Key` | `walletId, amount` | `Transaction` |
| POST `/withdrawals` | bearer | `Idempotency-Key` | `walletId, amount` | `Transaction` |
| POST `/transfers` | bearer | `Idempotency-Key` | `walletId, recipientWalletId, amount` | `Transaction` |
| GET `/limits` | bearer | | | `Limit {currency, type, perTransaction, daily, used, remaining}[]` |
| GET `/transactions` | bearer | | `page, size, type, currency, status, from, to` | `Page {items, page, totalPages, totalItems}` |
| GET `/statements` | bearer | | `currency, from, to, format` | file (blob) |

`Transaction` is assumed as `{id, walletId, type, direction, amount, currency, status, createdAt, counterpartyWalletId?}`.

## Unresolved contracts (check Swagger UI)

1. All request and response field names, including the access token field.
2. Pagination format and parameter names; how to load all wallets.
3. Enum values for type and status. The UI assumes `TOP_UP`, `WITHDRAWAL`, `TRANSFER` and only `COMPLETED`.
4. How direction (incoming/outgoing) is expressed in history.
5. Date filter format and time zone. The mock filters by the browser's local date.
6. Recipient identifier. The UI uses a wallet ID.
7. Full list of error codes and the validation error shape. Codes other than the two above are invented for the mock (`lib/errors.ts`).
8. Statement file name header (`Content-Disposition`) and error body for blob requests.
9. Whether registration logs the user in (the UI assumes it does not).
10. Which limit types exist. The mock limits top-up, withdrawal and sent transfers separately, resetting at Dhaka midnight.

## What is already built

`lib/api.ts`: base URL, `withCredentials`, in-memory bearer token, single-flight refresh, one retry that keeps the original headers, error mapping to `ApiError`, and `idempotencyHeader(key)`. It has not been run against a server.

`features/money/useIdempotentMutation.ts`: one key per operation, reused after network or server errors, double-submit blocked, queries refetched afterwards. The key is held in memory, so reloading the page during an unknown outcome loses it; check history before sending again.

Review `isRetryable` once real error codes are known. A lock-timeout 409, for example, should be safe to retry with the same key.

## Steps to connect

1. In `services/http.ts`, implement `auth` first and map DTOs to `types/index.ts`.
2. Call `configureSession` with a refresh function, and connect `onSessionLost` to `endSession()` from `AuthProvider`.
3. In `restore`, call refresh, store the token, then call `/auth/me`; return `null` if refresh is rejected.
4. Implement the remaining methods. For statements use `responseType: 'blob'` and parse JSON errors out of the blob.
5. Set `VITE_DATA_SOURCE=api`.
6. Remove or hide the demo-only imports (`DEMO_LOGIN`, `DEMO_RECIPIENTS`, demo controls). They are already hidden when not in mock mode, but stay in the bundle.

## CORS and cookies

The backend must allow the frontend origin explicitly (not `*`), allow credentials, and allow the `Authorization`, `Content-Type` and `Idempotency-Key` headers; expose `Content-Disposition` for downloads. The refresh cookie's `SameSite`, `Secure` and `Path` must suit your deployment. A Vite dev proxy is an alternative that avoids CORS locally.
