# Orthonik Frontend

Web client for Orthonik, a fintech wallet and payments backend (Spring Boot + PostgreSQL). Portfolio project: the payment source and bank are simulated, and no real money moves.

It runs in **demo mode** by default, so no backend is needed. The backend integration has **not been done or tested yet**. See [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md).

## Features

- Register, sign in, restore session after reload, sign out
- BDT and USD wallets (one per currency), wallet details and history
- Send money, top up and withdraw with a review step and `Idempotency-Key`
- Transaction history with date, type, status and currency filters, pagination and details
- Daily and per-transaction limits
- CSV and PDF statements (PDF needs the backend)
- Responsive layout with a mobile navigation drawer

## Logo

Two offset halves of an O, for the two sides of a double-entry record. Files: `src/assets/logo.svg`, `logo-reversed.svg` (dark backgrounds), `logo-mark.svg`, and `public/favicon.svg`.

## Technology

React, Vite, TypeScript (strict), Tailwind CSS v4, React Router, TanStack Query, Axios, React Hook Form, Zod, Lucide React, Sonner, date-fns, Vitest.

## Screenshots

| Dashboard | Send money | Mobile |
|---|---|---|
| _add `docs/dashboard.png`_ | _add `docs/transfer.png`_ | _add `docs/mobile.png`_ |

## Project structure

```text
src/
  app/          router
  components/   ui (generic), finance (money display), layout
  features/     one folder per feature: pages, components, api
  lib/          API client, errors, money, idempotency, config
  demo/         in-browser stand-in for the backend (demo mode only)
  types/        domain types
  styles/       theme tokens and global CSS
```

## Prerequisites

Node.js 20.19+ or 22.12+, and npm.

## Install and run

```bash
cd orthonik-frontend
npm install
npm run dev
```

Open http://localhost:5173. In demo mode, any email with a password of 8+ characters signs in (the form is prefilled). Do not use a real password. Demo data lives in the browser tab (`sessionStorage`); reset it under Settings.

## Environment variables

Copy `.env.example` to `.env`, then restart the dev server.

| Variable | Default | Meaning |
|---|---|---|
| `VITE_DEMO_MODE` | `true` | Set to `false` to use the real backend |
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | Backend base URL |

Variables are embedded at build time. Never put secrets in them.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (money and idempotency keys) |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serve the build |

A static host must rewrite unknown paths to `index.html`. A build made without `VITE_DEMO_MODE=false` is a demo build.

## Connecting the backend

1. Start the Spring Boot backend (see its README).
2. Verify the contracts listed in `BACKEND_INTEGRATION.md`.
3. Allow the origin `http://localhost:5173` in the backend CORS settings, with credentials.
4. Set `VITE_DEMO_MODE=false` and restart.

## Authentication

The access token is held in memory. The refresh token is an HttpOnly cookie that JavaScript never reads. On load, and after a 401, the app calls `/auth/refresh`; concurrent calls share one request, and tabs are serialised with the Web Locks API.

## API integration

All requests go through `src/lib/api-client.ts`. Each feature owns its calls. In demo mode the same requests are answered by an Axios adapter in `src/demo/`.

## Known limitations

- API request and response shapes are assumptions.
- Demo limits are invented sample values.
- A reload forgets pending idempotency keys. After a timeout, check history before repeating an operation.
- No search and no `GET /transactions/{id}`; details come from the list row.
- No profile editing, password reset or email verification (the backend has none).
- The JavaScript ships as one bundle (about 200 kB gzipped); routes are not code-split.
- Fonts load from Google Fonts and fall back to system fonts if blocked.
- No linter or end-to-end tests are included.
- The specified muted text and amber colours are slightly low in contrast for small text. Amber text uses a darker shade; muted text keeps the given token.

## Future improvements

Generate types from the backend's OpenAPI document, add route code splitting, component and end-to-end tests, and self-hosted fonts.
