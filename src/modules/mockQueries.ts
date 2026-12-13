import { CITIES_MOCK } from './mock'
import { CityFeed, FeedPosition } from './types'

// Запросы к коллекции mock-объектов, повторяющие логику бэкенда.
// Используются в thunk, когда бэкенд недоступен и пользователь — гость.

// GET /api/cities?lat_max=&page=&limit= — та же страница и total, что отдаёт бэкенд
export const mockCityList = (latMax: number | undefined, page: number, limit: number) => {
  const filtered = CITIES_MOCK.filter((city) => latMax === undefined || (city.lat ?? 0) <= latMax).sort(
    (a, b) => a.name.localeCompare(b.name, 'ru'),
  )
  const offset = (page - 1) * limit
  return { data: filtered.slice(offset, offset + limit), total: filtered.length }
}

// GitHub Pages: лента из Redis эмулируется в памяти — случайный порядок mock-городов
const mockFeed = { ids: [] as number[], position: 1, batch: 0 }

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const newMockBatch = () => {
  mockFeed.ids = shuffle(CITIES_MOCK.map((city) => city.id))
  mockFeed.position = 1
  mockFeed.batch += 1
}

// GET /api/cities/feed, POST /api/cities/feed/next (step 1) и /prev (step -1)
export const mockFeedItem = (step: 0 | 1 | -1 = 0): { city: CityFeed; place: FeedPosition } | null => {
  if (!CITIES_MOCK.length) return null
  if (!mockFeed.ids.length) newMockBatch()
  const position = mockFeed.position + step
  if (position > mockFeed.ids.length) newMockBatch()
  else mockFeed.position = Math.max(position, 1)
  const city = CITIES_MOCK.find((item) => item.id === mockFeed.ids[mockFeed.position - 1])!
  return {
    city: { ...city, liked_by_me: 0 },
    place: { position: mockFeed.position, batchSize: mockFeed.ids.length, batch: mockFeed.batch, feedId: 'mock' },
  }
}

// GET /api/cities/feed/{id} — город, открытый из плитки
export const mockCityById = (cityId: number): CityFeed | null => {
  const city = CITIES_MOCK.find((item) => item.id === cityId)
  return city ? { ...city, liked_by_me: 0 } : null
}
