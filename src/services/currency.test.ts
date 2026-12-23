import { describe, expect, it } from 'vitest'
import { convert, CURRENCIES, fromEur, MOCK_RATES_PER_EUR, toEur } from './currency'

describe('currency', () => {
  it('EUR é identidade', () => {
    expect(toEur(10, 'EUR')).toBe(10)
    expect(fromEur(10, 'EUR')).toBe(10)
  })
  it('converte para EUR e de volta', () => {
    expect(toEur(385, 'THB')).toBeCloseTo(385 / MOCK_RATES_PER_EUR.THB)
    expect(fromEur(toEur(123.45, 'USD'), 'USD')).toBeCloseTo(123.45)
  })
  it('convert entre moedas não-EUR', () => {
    expect(convert(100, 'USD', 'GBP')).toBeCloseTo((100 / 1.08) * 0.85)
    expect(convert(0, 'THB', 'VND')).toBe(0)
  })
  it('todas as moedas têm taxa positiva', () => {
    for (const c of CURRENCIES) expect(MOCK_RATES_PER_EUR[c]).toBeGreaterThan(0)
    expect(CURRENCIES).toContain('LAK')
  })
})
