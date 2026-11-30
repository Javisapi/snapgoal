// Small pure helpers for the match clock. Pure + tested so CI has a real gate to run.

export const pad2 = (n) => String(Math.abs(Math.trunc(n))).padStart(2, '0')

// Format accumulated centésimas as SS:CC, capped at the 30s match length.
export function formatClock(totalCentesimas) {
  const t = Math.max(0, Math.floor(totalCentesimas || 0))
  const secs = Math.min(30, Math.floor(t / 100))
  return `${pad2(secs)}:${pad2(t % 100)}`
}

// Map a stopped centésima to its football event (mirrors the game rules).
export function resolveCentesima(cent) {
  const c = ((Math.round(cent) % 100) + 100) % 100
  if (c === 0) return 'GOL'
  if (c === 99) return 'PENALTI'
  if (c === 98) return 'FALTA'
  if (c === 97) return 'CORNER'
  if (c === 13) return 'PROPIA'
  return 'SIN_GOL'
}
