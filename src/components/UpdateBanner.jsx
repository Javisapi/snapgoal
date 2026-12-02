import { useEffect, useState } from 'react'

export default function UpdateBanner() {
  const [show, setShow] = useState(false)
  const [waitingWorker, setWaitingWorker] = useState(null)
  const [forceReload, setForceReload] = useState(false)

  useEffect(() => {
    checkVersion()

    if (!('serviceWorker' in navigator)) return

    navigator.serviceWorker.getRegistration().then(reg => {
      if (!reg) return

      if (reg.waiting) {
        setWaitingWorker(reg.waiting)
        setShow(true)
      }

      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing
        if (!newWorker) return
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            setWaitingWorker(newWorker)
            setShow(true)
          }
        })
      })
    })
  }, [])

  async function checkVersion() {
    try {
      const res = await fetch('/version.json', { cache: 'no-store' })
      const data = await res.json()
      const stored = localStorage.getItem('app_version') || '0'
      console.log('[UpdateBanner] stored:', stored, 'server:', data.version, 'diff:', stored !== data.version)
      if (stored !== data.version) {
        setForceReload(true)
        setShow(true)
      }
    } catch (e) {
      console.log('[UpdateBanner] error checking version:', e)
    }
  }

  // Flush stale caches and shed the legacy caching worker (keep the push
  // worker), then reload — so "Aceptar" always lands on the latest deploy.
  async function flushAndReload() {
    try {
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.map(k => caches.delete(k)))
      }
    } catch { /* ignore */ }
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations()
        await Promise.all(regs.map(r => {
          const url = r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || ''
          return url.includes('sw-push') ? Promise.resolve() : r.unregister()
        }))
      }
    } catch { /* ignore */ }
    window.location.reload()
  }

  function handleAccept() {
    if (forceReload) {
      fetch('/version.json', { cache: 'no-store' })
        .then(res => res.json())
        .then(data => { localStorage.setItem('app_version', data.version) })
        .catch(() => {})
        .finally(flushAndReload)
      return
    }
    if (waitingWorker) waitingWorker.postMessage('skipWaiting')
    flushAndReload()
  }

  if (!show) return null

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <span style={styles.icon}></span>
        <h3 style={styles.title}>Actualización disponible</h3>
        <p style={styles.desc}>Hay una nueva versión de SnapGoal lista. Actualiza para ver las últimas mejoras.</p>
        <button style={styles.btn} onClick={handleAccept}>Aceptar</button>
      </div>
    </div>
  )
}

const styles = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1.5rem' },
  card: { background: '#1c1c1c', border: '1px solid rgba(37,224,163,0.25)', borderRadius: '18px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', maxWidth: '320px', textAlign: 'center' },
  icon: { fontSize: '2.5rem', lineHeight: 1 },
  title: { fontSize: '1.1rem', fontWeight: '900', color: '#25E0A3', margin: 0 },
  desc: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: 1.5 },
  btn: { background: '#25E0A3', color: '#04120C', border: 'none', borderRadius: '12px', padding: '0.9rem 2rem', fontSize: '0.95rem', fontWeight: '900', cursor: 'pointer', width: '100%', marginTop: '0.5rem' },
}
