import { FC } from 'react'

// SVG-иконки вместо эмодзи: эмодзи на iPhone, Android и Windows рисуются по-разному,
// а SVG выглядит одинаково на всех устройствах. Размер — 1em (по размеру текста), цвет — через CSS.

interface HeartProps {
  filled?: boolean
  className?: string
}

export const HeartIcon: FC<HeartProps> = ({ filled = true, className = '' }) => (
  <svg
    className={`icon icon-heart ${filled ? 'icon-heart--filled' : ''} ${className}`}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      d="M12 21s-7.5-4.6-10-9.3C.4 8.6 2.1 4.5 6 4.5c2.2 0 3.6 1.2 4.5 2.4.4.5.7 1 1.5 1s1.1-.5 1.5-1C14.4 5.7 15.8 4.5 18 4.5c3.9 0 5.6 4.1 4 7.2C19.5 16.4 12 21 12 21z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 2}
      strokeLinejoin="round"
    />
  </svg>
)

export const PinIcon: FC<{ className?: string }> = ({ className = '' }) => (
  <svg className={`icon icon-pin ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"
      fill="currentColor"
    />
  </svg>
)
