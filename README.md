# Orthonik — Frontend

Web client for Orthonik, a wallet application. **Portfolio project: the payment provider and bank are simulated. No real money moves.**

It currently runs on **mock data saved in your browser**. The Spring Boot backend is not connected yet (see `BACKEND_INTEGRATION.md`).

## Screenshots

_Add screenshots here:_ `docs/landing.png`, `docs/dashboard.png`, `docs/transfer.png`

## Features

- Landing page with expanding feature cards (mouse and keyboard)
- Register, log in, log out, session restore
- BDT and USD wallets, shown separately
- Top up, withdraw and transfer with a review step and idempotency keys
- Filtered, paginated transaction history
- Per-transaction and daily limits
- CSV and PDF statement downloads (clearly marked as demo files)
- Loading, empty and error states; responsive layout

## Stack

React, Vite, TypeScript (strict), Tailwind CSS 4, React Router 7, TanStack Query, Axios, React Hook Form, Zod, Lucide, Sonner, date-fns. Fonts are self-hosted with Fontsource: Manrope, Inter, IBM Plex Mono, plus a Noto Sans Bengali fallback used only for the ৳ sign.

## Install and run

Needs Node 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
```

Demo login: `demo@orthonik.test` / `DemoPass123` (or press **Use the demo account**).

| Command | Purpose |
|---|---|
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serve the build |
| `npm run typecheck` | Type check only |
| `npm test` | Unit tests for money maths and the mock's idempotency and limits |

When hosting `dist/`, send unknown paths to `index.html` so routes work on reload.

## Environment variables

Copy `.env.example` to `.env`.

| Variable | Default | Meaning |
|---|---|---|
| `VITE_DATA_SOURCE` | `mock` | `mock` or `api` |
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | Backend base URL |

## Demo mode

- A banner marks every signed-in and sign-in screen.
- Data is in `localStorage`, for this browser only. Passwords are only weakly hashed, so never enter a real one.
- **Settings → Demo controls** can simulate a network error, lose a payment response (to see a safe retry) or reset the data.
- Demo recipients are offered on the Send Money page.
- Limits (BDT 25,000 / 50,000, USD 250 / 500) are placeholders.
- `api` mode never falls back to mock data; until the adapter is written it shows "not connected" errors.

## Connecting the backend

Follow `BACKEND_INTEGRATION.md`.

## Structure

```text
src/
  app/          routes
  components/   ui, feedback, finance, layout
  features/     one folder per page area
  lib/          money, errors, Axios client, helpers
  services/     contract, mock adapter, HTTP adapter (stub)
  styles/       design tokens and shared classes
  types/        view models
```
