import { FC, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { AppHeader } from './components/AppHeader'
import { BottomNav } from './components/BottomNav'
import { LoadingOverlay } from './components/LoadingOverlay'
import { moveFeed } from './slices/feedSlice'
import { useAppDispatch } from './store'

// Оболочка приложения в виде экрана телефона (как в ЛР1). Данные страниц — в Redux.
export const AppLayout: FC = () => {
  const dispatch = useAppDispatch()

  // При загрузке приложения бэкенд формирует ленту из 100 случайных карточек в Redis
  // (для гостя и для авторизованного пользователя), даже если открыта не «Лента», а «Плитка»
  useEffect(() => {
    dispatch(moveFeed('current'))
  }, [dispatch])

  return (
    <div className="app-container">
      <AppHeader />
      <main className="app-content">
        <Outlet />
      </main>
      <BottomNav />
      <LoadingOverlay />
    </div>
  )
}
