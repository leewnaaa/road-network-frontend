import { FC } from 'react'
import { Button, Card } from 'react-bootstrap'
import { City } from '../modules/types'
import { formatCoords } from '../modules/media'
import { CityImage } from './CityImage'
import { HeartIcon, PinIcon } from './Icons'

interface Props {
  city: City
  onOpen: (id: number) => void
  onDelete?: (id: number) => void // есть только у своих городов авторизованного пользователя
}

export const CityCard: FC<Props> = ({ city, onOpen, onDelete }) => (
  <Card className="card" onClick={() => onOpen(city.id)}>
    <CityImage src={city.image_url} alt={city.name} />
    <Card.Body className="card-body">
      <Card.Title as="h3">{city.name}</Card.Title>
      <p className="card-coords">
        <PinIcon /> {formatCoords(city.lat, city.lon)}
      </p>
      <p className="card-likes">
        <HeartIcon /> {city.likes_count}
      </p>
      {/* Карточка целиком открывает город в ленте, отдельная кнопка «Подробнее» не нужна */}
      {onDelete && (
        <div className="card-actions">
          <Button
            className="delete-btn"
            title="Удалить город"
            onClick={(event) => {
              event.stopPropagation()
              onDelete(city.id)
            }}
          >
            Удалить
          </Button>
        </div>
      )}
    </Card.Body>
  </Card>
)
