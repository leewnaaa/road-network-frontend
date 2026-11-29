# ДОРСЕТЬ — фронтенд (лабораторная 7)

SPA на **React + TypeScript + Vite + React-Bootstrap** с менеджером состояний **Redux Toolkit**, запросами через **axios** и клиентом API, сгенерированным из **Swagger** бэкенда. Тема — строительство дорожной сети, услуги — города с координатами.

Бэкенд: [road-network-backend](https://github.com/leewnaaa/road-network-backend) (FastAPI, ветка `feature/frontend-codegen`).

## Что добавлено в ЛР7

| Требование | Где сделано |
|---|---|
| Развёртывание на GitHub Pages (только mock) | `npm run deploy` (`gh-pages -d dist`), `vite build --mode pages`, `.env.pages` (`VITE_USE_MOCK=true`) |
| base и basename для Pages | `vite.config.ts` → `base: '/road-network-frontend/'`, `src/App.tsx` → `<BrowserRouter basename={BASE_URL}>` |
| Файлы из `public/` с учётом base | `src/modules/config.ts` → `asset()`; `media.ts`, `mock.ts` |
| Обновление страницы на Pages (`/cities`) | `dist/404.html` — копия `index.html` (скрипт `build:pages`) |
| PWA: manifest и иконки | `vite.config.ts` → `VitePWA({ manifest })`, `public/pwa-*.png`, `apple-touch-icon.png` |
| PWA: Service Worker, работа офлайн | `src/main.tsx` → `registerSW()`, workbox precache оболочки и картинок |
| Адаптивность трёх страниц | `src/index.css`, блок «ЛР7: АДАПТИВНОСТЬ» — Плитка, Добавление, Вход (Лента подстраивается под видео) |
| HTTPS на Node.js (реверс-прокси Vite) | `npm run cert` → `scripts/make-cert.mjs` (mkcert), `vite.config.ts` → `server.https` |
| Доступ с телефона по IP ноутбука | `vite.config.ts` → `server.host: true`, proxy `/api`, `/minio` на бэкенд ноутбука |
| Deployment-диаграмма | `docs/deployment.png` (`docs/deployment.svg`) |

### Адаптивность: количество колонок в «Плитке»

| Ширина экрана | Колонок | Высота фото | Окно приложения |
|---|---|---|---|
| < 360px | 1 | 160px | весь экран |
| 360–575px | 2 | 120px | весь экран |
| 576–991px | 3 | 140px | 720px |
| 992–1399px | 4 | 160px | 1140px |
| ≥ 1400px | 5 | 170px | 1320px |

Колонки задаются переменной `--grid-cols` в `grid-template-columns: repeat(var(--grid-cols), minmax(0, 1fr))`, медиазапросы меняют только её значение. Добавление от 768px — фото и видео в две колонки; Вход — форма до 460px по центру. Лента не меняется: плеер подстраивается под видео.

### Две ветки ЛР7

| Ветка | Что в ней |
|---|---|
| `feature/adaptive-pwa-pages` | исходный код (React, стили, настройки Vite, PWA, HTTPS) |
| `gh-pages` | **bundle** — собранное приложение (`dist/`), его раздаёт GitHub Pages |

Ветку `gh-pages` вручную не редактируют: её создаёт и обновляет `npm run deploy` (библиотека `gh-pages`).

### GitHub Pages

```bash
npm run deploy               # predeploy: tsc + vite build --mode pages + 404.html, затем gh-pages -d dist
```

Settings → Pages → Source: **Deploy from a branch**, ветка `gh-pages`, папка `/ (root)`.
Адрес: https://leewnaaa.github.io/road-network-frontend/

### HTTPS и телефон в локальной сети

```bash
npm run cert                 # cert/ca.crt, ca.key, cert.crt, cert.key для localhost и IP ноутбука
npm run dev                  # https://localhost:3000 и https://<IP ноутбука>:3000
```

1. Ноутбук `DESKTOP-BCOUQ5P` и телефон подключены к одной Wi-Fi сети — локальная сеть `192.168.1.0/24` (без VPN). IP ноутбука — 192.168.1.8 (`ipconfig` → «IPv4-адрес»).
   Сертификаты выпускаем сами (свой CA) и размещаем на сервере — в папке `cert/`, откуда их читает `vite.config.ts`.
2. `cert/ca.crt` установить как доверенный корневой центр: на Windows (двойной клик → «Доверенные корневые центры сертификации») и на телефоне (Android: Настройки → Безопасность → Шифрование и учётные данные → Установить сертификат → Сертификат ЦС).
3. Брандмауэр Windows должен пропускать Node.js на порт 3000 (частная сеть).
4. Бэкенд запускается на ноутбуке как обычно; телефон ходит на него через реверс-прокси Vite.

Приватные ключи `*.key` в git не попадают (`.gitignore`).

## Что добавлено в ЛР6

| Требование | Где сделано |
|---|---|
| Redux Toolkit: фильтр услуг в store | `src/slices/citiesSlice.ts` (`filters.latMax`), `src/components/CityFilter.tsx` |
| Данные карточек с бэкенда, фильтр в запросе | thunk `fetchCities` → `GET /api/cities?lat_max=` |
| Mock-объекты при недоступном бэкенде (только гость) | `fetchCities`, `fetchFeedCity` → `src/modules/mockQueries.ts` |
| Кодогенерация из Swagger, axios | `scripts/generate-api.mjs`, `src/api/Api.ts`, `src/api/index.ts` |
| redux-thunk для методов домена услуг | `src/slices/citiesSlice.ts`, `feedSlice.ts`, `cityDraftSlice.ts` |
| Анимация загрузки, блокирующая кнопки | `src/slices/loadingSlice.ts` + `src/components/LoadingOverlay.tsx` |
| Страница авторизации | `src/pages/LoginPage.tsx` (`/login`) |
| Вход/выход только через axios, состояние в Redux вручную | `src/pages/LoginPage.tsx`, `src/components/BottomNav.tsx`, `src/slices/userSlice.ts` (`loginSuccess`, `logout`) |
| Вход ↔ Выход в меню, сброс фильтра при выходе | `src/components/BottomNav.tsx`, `citiesSlice` → `addCase(logout)` |
| Страница добавления услуги | `src/pages/AddCityPage.tsx` (`/cities/add`) |
| Кнопки удаления и лайков | «Удалить» на карточке своего города (`is_mine = 1`), ❤️ в ленте |
| CORS: proxy Vite, второй маршрут для S3 | `vite.config.ts`: `/api` → `:8000`, `/minio` → `:9000` |

## Запуск

```bash
# бэкенд (в road-network-backend, ветка feature/frontend-codegen)
docker compose up -d
alembic upgrade head
python main.py               # http://127.0.0.1:8000/docs

# фронтенд
npm install
npm run generate-api         # перегенерировать src/api/Api.ts из http://127.0.0.1:8000/openapi.json
npm run dev                  # http://localhost:3000
```

Без запущенного бэкенда фронтенд тоже работает: гость видит ленту и плитку из коллекции mock-объектов.

## Проксирование (CORS)

Браузер ходит только на `http://localhost:3000`, Vite пересылает запросы дальше:

| Маршрут фронтенда | Куда уходит | Для чего |
|---|---|---|
| `/api/...` | `http://127.0.0.1:8000/api/...` | REST API FastAPI |
| `/minio/cities/<файл>` | `http://127.0.0.1:9000/cities/<файл>` | фото и видео из MinIO (S3) |

Бэкенд отдаёт ссылки вида `http://localhost:9000/cities/<uuid>.jpg`; функция `toProxyUrl` (`src/modules/media.ts`) превращает их в `/minio/cities/<uuid>.jpg`. Во вкладке **Network** видны запросы `/api/cities?lat_max=...` и `/minio/cities/...`.

Сессионная кука `session_id` (HttpOnly) ставится на `localhost:3000`, поэтому браузер сам отправляет её во все запросы `/api`.

## Кодогенерация

`scripts/generate-api.mjs` запускает `swagger-typescript-api` с `httpClientType: 'axios'` и `moduleNameIndex: 1`. В бэкенде `operationId` равен имени функции-обработчика (`generate_unique_id_function=lambda route: route.name` в `main.py`), поэтому методы названы по теме:

| Метод клиента | Запрос | Thunk |
|---|---|---|
| `api.cities.listCities({ lat_max })` | `GET /api/cities` | `fetchCities` |
| `api.cities.feedFirst()` | `GET /api/cities/feed` | `fetchFeedCity` |
| `api.cities.feedById(id, { next })` | `GET /api/cities/feed/{id}` | `fetchFeedCity` |
| `api.cities.likeCity(id, { like })` | `POST /api/cities/{id}/like` | `likeCity` |
| `api.cities.deleteCity(id)` | `DELETE /api/cities/{id}` | `deleteCity` |
| `api.cities.getDraft()` | `GET /api/cities/draft` | `fetchCityDraft` |
| `api.cities.createCity({ name, photo, video })` | `POST /api/cities` (multipart) | `createCityDraft` |
| `api.cities.publishCity(id, data)` | `PUT /api/cities/{id}/publish` | `publishCity` |

Авторизация — без кодогенерации и thunk: `axios.post` вызывается прямо в обработчике кнопки, ответ вручную передаётся в Redux:

| Кнопка | Где | Запрос | Затем |
|---|---|---|---|
| «Войти» | `LoginPage.tsx`, `handleSubmit` | `axios.post('/api/users/login', { username, password })` | `dispatch(loginSuccess(data))`, переход в ленту |
| «Выход» | `BottomNav.tsx`, `handleLogout` | `axios.post('/api/users/logout')` | `dispatch(logout())` — сброс пользователя и фильтра |

## Состояние Redux

```
store
├── cities     { filters: { latMax }, list: City[], source: 'api'|'mock', error }
├── feed       { current: CityFeed|null, source, error }
├── cityDraft  { draft: CityOut|null, error }
├── user       { isAuthenticated, id, username }
└── loading    { pending }   // число выполняющихся thunk
```

| Слайс | reducers (синхронные) | thunk (extraReducers) |
|---|---|---|
| `cities` | `setLatMax`, `resetFilters` | `fetchCities`, `deleteCity`; реагирует на `likeCity.fulfilled` и `logout` (сброс фильтра) |
| `feed` | — | `fetchFeedCity`, `likeCity`; на `logout` снимает «мой лайк» |
| `cityDraft` | `clearDraftError` | `fetchCityDraft`, `createCityDraft`, `publishCity`; на `logout` очищается |
| `user` | `loginSuccess`, `logout` | — (вход/выход только axios) |
| `loading` | — | `addMatcher(isPending())` +1, `addMatcher(isAnyOf(isFulfilled(), isRejected()))` −1 |

`user` не сохраняется в localStorage: после **F5** интерфейс снова гостевой, а кука `session_id` остаётся во вкладке **Application → Cookies**. С ней в Insomnia/Postman `GET /api/cities` возвращает `is_mine: 1` у своих городов — это признак для кнопки удаления.

Для отладки подходит расширение браузера **Redux DevTools** — `configureStore` подключает его автоматически.

## Страницы

| № | Пункт меню | Адрес | Гость | Пользователь |
|---|---|---|---|---|
| 1 | Лента | `/`, `/?city_id=<id>` | просмотр, «Дальше» | + лайк ❤️ / снятие лайка |
| 2 | Добавление | `/cities/add` | недоступна (→ `/login`) | шаг 1: название, фото, видео → черновик; шаг 2: описание, координаты → публикация |
| 3 | Плитка | `/cities` | список с фильтром по широте | + «Удалить» на своих карточках |
| 4 | Вход / Выход | `/login` | форма входа | в меню «Выход»: сброс состояния и фильтра |

## Структура

```
scripts/generate-api.mjs        кодогенерация клиента из Swagger
src/
  main.tsx                      Provider store
  store.ts                      configureStore, RootState, useAppDispatch/useAppSelector
  App.tsx                       роутинг, доступ к «Добавлению» и «Входу»
  AppLayout.tsx                 шапка + страница + меню + анимация загрузки
  api/Api.ts                    сгенерированный клиент (axios)
  api/index.ts                  экземпляр api
  slices/                       citiesSlice, feedSlice, cityDraftSlice, userSlice, loadingSlice
  components/                   AppHeader, BottomNav, CityCard, CityFilter, CityImage, CityVideo, LoadingOverlay
  pages/                        FeedPage, CitiesPage, AddCityPage, LoginPage
  modules/
    errors.ts                   разбор ошибок axios, «бэкенд недоступен»
    media.ts                    файлы по умолчанию, переписывание ссылок MinIO на /minio
    mock.ts, mockQueries.ts     коллекция mock-объектов и запросы к ней
    types.ts                    City, CityFeed (на основе сгенерированных типов)
  hooks/useDebounce.ts          задержка запроса при движении ползунка
```
