export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1';

/** Demo mode is on unless explicitly disabled, so the app runs without a backend. */
export const DEMO_MODE: boolean = import.meta.env.VITE_DEMO_MODE !== 'false';
