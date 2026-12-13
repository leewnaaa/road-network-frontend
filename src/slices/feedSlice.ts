import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '../api'
import type { CityFeedItemOut, LikeOut } from '../api/Api'
import { USE_MOCK } from '../modules/config'
import { errorMessage, isBackendDown, isNotFound } from '../modules/errors'
import { mockCityById, mockFeedItem } from '../modules/mockQueries'
import { CityFeed, DataSource, FeedPosition } from '../modules/types'
import type { RootState } from '../store'
import { logout } from './userSlice'

interface FeedState {
  current: CityFeed | null // город, показанный на странице «Лента»
  place: FeedPosition | null // его номер в ленте из Redis; null — город открыт из плитки по id
  source: DataSource
  error: string | null
  loadingCurrent: boolean // идёт GET /feed — второй такой же запрос не отправляем
}

const initialState: FeedState = {
  current: null,
  place: null,
  loadingCurrent: false,
  source: 'api',
  error: null,
}

type FeedResult = { city: CityFeed | null; place: FeedPosition | null; source: DataSource }

// Ответ бэкенда -> город + место в ленте (position / batch_size, подборка batch)
const fromItem = ({ position, batch_size, batch, feed_id, ...city }: CityFeedItemOut): FeedResult => ({
  city,
  place: { position, batchSize: batch_size, batch, feedId: feed_id },
  source: 'api',
})

const fromMock = (step: 0 | 1 | -1): FeedResult => {
  const item = mockFeedItem(step)
  return { city: item?.city ?? null, place: item?.place ?? null, source: 'mock' }
}

// Лента из Redis. 'current' — GET /api/cities/feed (при загрузке приложения бэкенд формирует
// 100 случайных карточек для сессии), 'next' / 'prev' — POST /api/cities/feed/next | /prev.
export const moveFeed = createAsyncThunk<
  FeedResult,
  'current' | 'next' | 'prev',
  { state: RootState; rejectValue: string }
>('feed/moveFeed', async (direction, { getState, signal, rejectWithValue }) => {
  const step = direction === 'next' ? 1 : direction === 'prev' ? -1 : 0
  if (USE_MOCK) return fromMock(step)
  try {
    const request =
      direction === 'next'
        ? api.cities.feedNext({ signal })
        : direction === 'prev'
          ? api.cities.feedPrev({ signal })
          : api.cities.feedCurrent({ signal })
    const { data } = await request
    return fromItem(data)
  } catch (error) {
    if (isNotFound(error)) return { city: null, place: null, source: 'api' }
    if (!getState().user.isAuthenticated && isBackendDown(error)) return fromMock(step)
    return rejectWithValue(errorMessage(error, 'Не удалось загрузить ленту'))
  }
}, {
  // При первом заходе GET /feed вызывают и оболочка приложения, и страница «Лента».
  // Без куки feed_id два одновременных запроса создали бы две разные ленты — отправляем один.
  condition: (direction, { getState }) => !(direction === 'current' && getState().feed.loadingCurrent),
})

// GET /api/cities/feed/{id} — город, открытый из плитки («Подробнее»); ленту в Redis не меняет
export const fetchFeedCity = createAsyncThunk<
  FeedResult,
  number,
  { state: RootState; rejectValue: string }
>('feed/fetchFeedCity', async (cityId, { getState, signal, rejectWithValue }) => {
  if (USE_MOCK) return { city: mockCityById(cityId), place: null, source: 'mock' }
  try {
    const { data } = await api.cities.feedById(cityId, { signal })
    return { city: data, place: null, source: 'api' }
  } catch (error) {
    if (isNotFound(error)) return { city: null, place: null, source: 'api' }
    if (!getState().user.isAuthenticated && isBackendDown(error)) {
      return { city: mockCityById(cityId), place: null, source: 'mock' }
    }
    return rejectWithValue(errorMessage(error, 'Не удалось загрузить город'))
  }
})

// POST /api/cities/{id}/like — поставить (1) или снять (0) лайк
export const likeCity = createAsyncThunk<LikeOut, { cityId: number; like: 0 | 1 }, { rejectValue: string }>(
  'feed/likeCity',
  async ({ cityId, like }, { rejectWithValue }) => {
    try {
      const { data } = await api.cities.likeCity(cityId, { like })
      return data
    } catch (error) {
      return rejectWithValue(errorMessage(error, 'Не удалось поставить лайк'))
    }
  },
)

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const pending = (state: FeedState) => {
      state.error = null
    }
    const fulfilled = (state: FeedState, action: { payload: FeedResult }) => {
      state.current = action.payload.city
      state.place = action.payload.place
      state.source = action.payload.source
    }
    const rejected = (
      state: FeedState,
      action: { payload?: string; meta: { aborted: boolean } },
    ) => {
      if (action.meta.aborted) return
      state.error = action.payload ?? 'Не удалось загрузить ленту'
    }

    builder
      .addCase(moveFeed.pending, (state, action) => {
        pending(state)
        if (action.meta.arg === 'current') state.loadingCurrent = true
      })
      .addCase(moveFeed.fulfilled, (state, action) => {
        fulfilled(state, action)
        state.loadingCurrent = false
      })
      .addCase(moveFeed.rejected, (state, action) => {
        rejected(state, action)
        state.loadingCurrent = false
      })
      .addCase(fetchFeedCity.pending, pending)
      .addCase(fetchFeedCity.fulfilled, fulfilled)
      .addCase(fetchFeedCity.rejected, rejected)
      .addCase(likeCity.fulfilled, (state, action) => {
        if (state.current?.id === action.payload.city_id) {
          state.current.likes_count = action.payload.likes_count
          state.current.liked_by_me = action.payload.like
        }
      })
      .addCase(likeCity.rejected, (state, action) => {
        state.error = action.payload ?? 'Не удалось поставить лайк'
      })
      .addCase(logout, (state) => {
        if (state.current) state.current.liked_by_me = 0
      })
  },
})

export default feedSlice.reducer
