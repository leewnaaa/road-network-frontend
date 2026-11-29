// Базовый путь приложения: '/' в dev и '/road-network-frontend/' на GitHub Pages (vite.config.ts → base)
export const BASE_URL = import.meta.env.BASE_URL

// На GitHub Pages бэкенда нет: данные берутся только из коллекции mock-объектов (.env.pages)
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// Путь к файлу из public/ с учётом base: asset('mock/moscow.jpg') -> /road-network-frontend/mock/moscow.jpg
export const asset = (path: string): string => `${BASE_URL}${path.replace(/^\//, '')}`
