import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/vieyalabs-ds.css'
import App from './App.jsx'
import { registerPushSW } from './lib/pushNotifications'
import { LanguageProvider } from './contexts/LanguageContext'

const CACHE_VERSION = '3'
if (sessionStorage.getItem('cache_version') !== CACHE_VERSION) {
  Object.keys(sessionStorage).forEach(k => {
    if (k.startsWith('player_')) sessionStorage.removeItem(k)
  })
  sessionStorage.setItem('cache_version', CACHE_VERSION)
}

registerPushSW()

// One-time housekeeping: shed the legacy caching service worker (/sw.js) and
// its caches so a fresh client can't be re-pinned to a stale shell. The push
// worker (/sw-push.js) is left alone. No reload here — this is silent cleanup.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations?.().then(regs => {
    regs.forEach(r => {
      const url = r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || ''
      if (url.endsWith('/sw.js')) r.unregister().catch(() => {})
    })
  }).catch(() => {})
  if ('caches' in window) {
    caches.keys?.().then(keys => keys.forEach(k => {
      if (k.startsWith('snapgoal')) caches.delete(k)
    })).catch(() => {})
  }
}

// Recargar cuando el usuario acepta la actualización desde el banner
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.location.reload()
  })
}

createRoot(document.getElementById('root')).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
)
