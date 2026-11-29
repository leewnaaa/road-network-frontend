/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  // true в сборке для GitHub Pages (.env.pages): данные только из mock-коллекции
  readonly VITE_USE_MOCK?: string
  readonly VITE_MINIO_URL?: string
}
