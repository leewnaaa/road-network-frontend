import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { registerSW } from 'virtual:pwa-register'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App'
import { store } from './store'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)

// PWA: регистрируем Service Worker из vite-plugin-pwa (кеширует оболочку приложения для работы офлайн)
if ('serviceWorker' in navigator) {
  registerSW({ immediate: true })
}
