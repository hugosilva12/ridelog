import type { Currency } from '@/types'

/** DEMONSTRATIVE rates (units of currency per 1 EUR). Not real-time market data. */
export const MOCK_RATES_PER_EUR: Record<Currency, number> = {
  EUR: 1,
  THB: 38.5,
  USD: 1.08,
  GBP: 0.85,
  VND: 27000,
  LAK: 23500,
}
export const CURRENCIES = Object.keys(MOCK_RATES_PER_EUR) as Currency[]

export const toEur = (amount: number, from: Currency) => amount / MOCK_RATES_PER_EUR[from]
export const fromEur = (eur: number, to: Currency) => eur * MOCK_RATES_PER_EUR[to]
export const convert = (amount: number, from: Currency, to: Currency) => fromEur(toEur(amount, from), to)
