import fs from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Имя репозитория на GitHub: приложение на Pages живёт по адресу
// https://leewnaaa.github.io/road-network-frontend/
const REPO_NAME = 'road-network-frontend'

// HTTPS для dev-сервера (он же реверс-прокси на Node.js).
// Сертификаты создаются командой `npm run cert` в папке cert/ (в git не попадают).
// Если сертификатов нет — сервер работает по http, как в ЛР6.
const certFile = new URL('./cert/cert.crt', import.meta.url)
const keyFile = new URL('./cert/cert.key', import.meta.url)
const https =
  fs.existsSync(certFile) && fs.existsSync(keyFile)
    ? { cert: fs.readFileSync(certFile), key: fs.readFileSync(keyFile) }
    : undefined

// Маршруты реверс-прокси: телефон обращается к https://<IP ноутбука>:3000,
// а Vite пересылает запросы на бэкенд и MinIO, запущенные на этом же ноутбуке.
const proxy = {
  // 1-й маршрут: REST API FastAPI
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
  // статические файлы бэкенда (/static/img/...), если в БД записан такой путь
  '/static': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
  // 2-й маршрут: файлы из MinIO (S3). /minio/cities/<файл> -> http://127.0.0.1:9000/cities/<файл>
  '/minio': {
    target: 'http://127.0.0.1:9000',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/minio/, ''),
  },
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // `vite build --mode pages` — сборка для GitHub Pages (base = /road-network-frontend/, только mock).
  // dev и обычная сборка — base = /, данные с бэкенда через proxy.
  const base = mode === 'pages' ? `/${REPO_NAME}/` : '/'

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false, // Service Worker регистрируем сами в main.tsx (registerSW)
        devOptions: {
          enabled: true, // manifest и Service Worker работают и в режиме dev
          navigateFallbackAllowlist: [/^\/$/],
        },
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          name: 'ДОРСЕТЬ — строительство дорожной сети',
          short_name: 'ДОРСЕТЬ',
          description: 'Города дорожной сети с координатами и расчёт стоимости строительства по схеме «звезда/снежинка»',
          lang: 'ru',
          start_url: base,
          scope: base,
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#f4f5f7',
          theme_color: '#111111',
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Оболочка приложения и картинки — в precache: после установки PWA работает без сети
          // (видео в precache не кладём — они тяжёлые, в офлайне в ленте показывается постер)
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,ico}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          // Запросы к бэкенду не подменяем страницей index.html
          navigateFallbackDenylist: [/^\/api/, /^\/static/, /^\/minio/],
        },
      }),
    ],
    server: {
      port: 3000,
      host: true, // слушаем все интерфейсы: приложение открывается с телефона по IP ноутбука
      https,
      proxy,
    },
    preview: {
      port: 4173,
      host: true,
      https,
      proxy,
    },
  }
})
