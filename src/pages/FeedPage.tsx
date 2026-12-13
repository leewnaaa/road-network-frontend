import { FC, useEffect, useState } from 'react'
import { Alert } from 'react-bootstrap'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CityVideo } from '../components/CityVideo'
import { HeartIcon, PinIcon } from '../components/Icons'
import { formatCoords } from '../modules/media'
import { ROUTES } from '../Routes'
import { fetchFeedCity, likeCity, moveFeed } from '../slices/feedSlice'
import { useAppDispatch, useAppSelector } from '../store'

const FeedPage: FC = () => {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const idParam = params.get('city_id')
  const cityId = idParam ? Number(idParam) : undefined

  const { current: city, place, error } = useAppSelector((state) => state.feed)
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated)
  const pending = useAppSelector((state) => state.loading.pending > 0)
  const [expanded, setExpanded] = useState(false)

  // ?city_id=… — город открыт из плитки; без параметра — текущая карточка ленты из Redis
  useEffect(() => {
    setExpanded(false)
    if (cityId !== undefined) {
      const request = dispatch(fetchFeedCity(cityId))
      return () => request.abort()
    }
    dispatch(moveFeed('current'))
  }, [dispatch, cityId, isAuthenticated])

  // Из плитки «Дальше» возвращает в ленту, в ленте — следующая карточка
  // (после 100-й бэкенд формирует новую сотню)
  const handleNext = () => {
    if (!place) {
      navigate(ROUTES.FEED)
      return
    }
    setExpanded(false)
    dispatch(moveFeed('next'))
  }

  const handlePrev = () => {
    setExpanded(false)
    dispatch(moveFeed('prev'))
  }

  const handleLike = () => {
    if (!city || !isAuthenticated) return
    dispatch(likeCity({ cityId: city.id, like: city.liked_by_me ? 0 : 1 }))
  }

  if (!city) {
    return pending ? (
      <div className="feed-page reels-player" />
    ) : (
      <p className="page-subtitle">{error ?? 'Опубликованных городов пока нет.'}</p>
    )
  }

  return (
    <div className="feed-page">
      <div className="reels-player">
        <CityVideo src={city.video_url} poster={city.image_url} />

        {error && (
          <Alert variant="danger" className="feed-alert">
            {error}
          </Alert>
        )}

        {/* Порядковый номер карточки в ленте из Redis */}
        {place && (
          <div className="feed-counter">
            {place.position} / {place.batchSize}
            <span className="feed-batch">подборка {place.batch}</span>
          </div>
        )}

        <div className="reels-actions">
          <div className="action-item">
            <button
              type="button"
              className={`action-circle ${isAuthenticated ? '' : 'action-disabled'}`}
              onClick={handleLike}
              disabled={!isAuthenticated}
              title={isAuthenticated ? (city.liked_by_me ? 'Убрать лайк' : 'Поставить лайк') : 'Войдите, чтобы ставить лайки'}
            >
              <HeartIcon filled={Boolean(city.liked_by_me)} />
            </button>
            <span className="action-label">{city.likes_count}</span>
          </div>
          {place && (
            <div className="action-item">
              <button
                type="button"
                className={`action-circle ${place.position === 1 ? 'action-disabled' : ''}`}
                onClick={handlePrev}
                disabled={place.position === 1}
              >
                ←
              </button>
              <span className="action-label">Назад</span>
            </div>
          )}
          <div className="action-item">
            <button type="button" className="action-circle" onClick={handleNext}>
              →
            </button>
            <span className="action-label">{place ? 'Дальше' : 'В ленту'}</span>
          </div>
        </div>

        <div className="reels-overlay">
          <h2>{city.name}</h2>
          <p>
            <PinIcon /> {formatCoords(city.lat, city.lon)}
          </p>
          {city.description && (
            <div className="reels-desc-wrap">
              <p className={`description-text ${expanded ? 'expanded' : ''}`}>{city.description}</p>
              {city.description.length > 90 && (
                <button type="button" className="desc-more-inline" onClick={() => setExpanded((value) => !value)}>
                  {expanded ? 'Свернуть' : 'Ещё...'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FeedPage
