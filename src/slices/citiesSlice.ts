import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { api } from '../api'
import { USE_MOCK } from '../modules/config'
import { errorMessage, isBackendDown } from '../modules/errors'
import { mockCityList } from '../modules/mockQueries'
import { City, CityFilters, DataSource } from '../modules/types'
import type { RootState } from '../store'
import { logout } from './userSlice'
import { likeCity } from './feedSlice'

export const LAT_MIN = 40
export const LAT_MAX = 70
export const PAGE_SIZE = 12 // карточек на странице (бэкенд разрешает не больше 100)

const DEFAULT_FILTERS: CityFilters = { latMax: LAT_MAX }

interface CitiesState {
  filters: CityFilters
  list: City[] // карточки только текущей страницы
  currentPage: number // номер страницы, с 1
  total: number // сколько всего городов подходит под фильтр
  source: DataSource
  error: string | null
}

const initialState: CitiesState = {
  filters: DEFAULT_FILTERS,
  list: [],
  currentPage: 1,
  total: 0,
  source: 'api',
  error: null,
}

// GET /api/cities?lat_max=&page=&limit= — фильтр и номер страницы берутся из Redux
export const fetchCities = createAsyncThunk<
  { data: City[]; total: number; source: DataSource },
  void,
  { state: RootState; rejectValue: string }
>('cities/fetchCities', async (_, { getState, signal, rejectWithValue }) => {
  const { cities, user } = getState()
  const latMax = cities.filters.latMax < LAT_MAX ? cities.filters.latMax : undefined
  const page = cities.currentPage
  // GitHub Pages: бэкенда нет, фильтруем и режем на страницы коллекцию mock-объектов
  if (USE_MOCK) return { ...mockCityList(latMax, page, PAGE_SIZE), source: 'mock' as const }
  try {
    const { data } = await api.cities.listCities({ lat_max: latMax, page, limit: PAGE_SIZE }, { signal })
    return { data: data.data, total: data.total, source: 'api' as const }
  } catch (error) {
    if (!user.isAuthenticated && isBackendDown(error)) {
      return { ...mockCityList(latMax, page, PAGE_SIZE), source: 'mock' as const }
    }
    return rejectWithValue(errorMessage(error, 'Не удалось загрузить города'))
  }
})

export const deleteCity = createAsyncThunk<number, number, { rejectValue: string }>(
  'cities/deleteCity',
  async (cityId, { rejectWithValue }) => {
    try {
      await api.cities.deleteCity(cityId)
      return cityId
    } catch (error) {
      return rejectWithValue(errorMessage(error, 'Не удалось удалить город'))
    }
  },
)

const citiesSlice = createSlice({
  name: 'cities',
  initialState,
  reducers: {
    setLatMax(state, action: PayloadAction<number>) {
      state.filters.latMax = action.payload
      state.currentPage = 1 // новый фильтр — показываем с первой страницы
    },
    resetFilters(state) {
      state.filters = DEFAULT_FILTERS
      state.currentPage = 1
    },
    setCurrentPage(state, action: PayloadAction<number>) {
      state.currentPage = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCities.pending, (state) => {
        state.error = null
      })
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.list = action.payload.data
        state.total = action.payload.total
        state.source = action.payload.source
      })
      .addCase(fetchCities.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.error = action.payload ?? 'Не удалось загрузить города'
      })
      .addCase(deleteCity.fulfilled, (state, action) => {
        state.list = state.list.filter((city) => city.id !== action.payload)
        state.total = Math.max(0, state.total - 1)
      })
      .addCase(deleteCity.rejected, (state, action) => {
        state.error = action.payload ?? 'Не удалось удалить город'
      })
      .addCase(likeCity.fulfilled, (state, action) => {
        const city = state.list.find((item) => item.id === action.payload.city_id)
        if (city) city.likes_count = action.payload.likes_count
      })

      .addCase(logout, (state) => {
        state.filters = DEFAULT_FILTERS
        state.currentPage = 1
        state.error = null
      })
  },
})

export const { setLatMax, resetFilters, setCurrentPage } = citiesSlice.actions
export default citiesSlice.reducer
