import type { Services } from './contract'
import { httpServices } from './http'
import { mockServices } from './mock/service'

// Chosen once at build time. There is no silent fallback from API to mock.
export const isMock = (import.meta.env.VITE_DATA_SOURCE ?? 'mock') === 'mock'
export const services: Services = isMock ? mockServices : httpServices
