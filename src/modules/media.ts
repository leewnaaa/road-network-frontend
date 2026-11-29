import { asset } from './config'

export const DEFAULT_IMAGE = asset('DefaultImage.jpg')
export const DEFAULT_VIDEO = asset('DefaultVideo.mp4')

// Бэкенд отдаёт прямые ссылки на MinIO (MINIO_PUBLIC_URL/бакет/файл).
// Переписываем их на второй маршрут proxy Vite: http://localhost:9000/cities/x.jpg -> /minio/cities/x.jpg
const MINIO_URL = (import.meta.env.VITE_MINIO_URL ?? 'http://localhost:9000').replace(/\/$/, '')
const MINIO_PROXY = '/minio'

export const toProxyUrl = (url: string): string => {
  for (const origin of [MINIO_URL, MINIO_URL.replace('localhost', '127.0.0.1')]) {
    if (url.startsWith(`${origin}/`)) return `${MINIO_PROXY}${url.slice(origin.length)}`
  }
  return url
}

export const imageOrDefault = (url: string | null | undefined): string => (url ? toProxyUrl(url) : DEFAULT_IMAGE)
export const videoOrDefault = (url: string | null | undefined): string => (url ? toProxyUrl(url) : DEFAULT_VIDEO)

// Варианты адреса по порядку: через proxy /minio, напрямую из MinIO, файл по умолчанию.
// Компоненты CityImage/CityVideo переходят к следующему, если текущий не загрузился.
export const mediaCandidates = (url: string | null | undefined, fallback: string): string[] => {
  if (!url) return [fallback]
  const proxied = toProxyUrl(url)
  return [...new Set([proxied, url, fallback])]
}

export const formatCoords = (lat: number | null, lon: number | null): string =>
  lat === null || lon === null ? 'координаты не указаны' : `${lat.toFixed(4)}, ${lon.toFixed(4)}`
