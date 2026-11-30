import { describe, it, expect } from 'vitest'
import { pad2, formatClock, resolveCentesima } from './format.js'

describe('format helpers', () => {
  it('pads to two digits', () => {
    expect(pad2(3)).toBe('03')
    expect(pad2(42)).toBe('42')
    expect(pad2(0)).toBe('00')
  })

  it('formats the clock as SS:CC and caps seconds at 30', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(2240)).toBe('22:40')
    expect(formatClock(3599)).toBe('30:99')
  })
})

describe('centésima → event (game rules)', () => {
  it('maps the special hundredths', () => {
    expect(resolveCentesima(0)).toBe('GOL')
    expect(resolveCentesima(99)).toBe('PENALTI')
    expect(resolveCentesima(98)).toBe('FALTA')
    expect(resolveCentesima(97)).toBe('CORNER')
    expect(resolveCentesima(13)).toBe('PROPIA')
  })
  it('everything else is no goal', () => {
    expect(resolveCentesima(42)).toBe('SIN_GOL')
  })
})
