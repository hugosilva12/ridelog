import { differenceInCalendarDays, parseISO } from 'date-fns'
import type { Expense, ExpenseCategory, Review, Trip, TripEntry } from '@/types'
import { t } from '@/i18n'
import { toEur } from './currency'

export interface TripStats {
  totalKm: number
  days: number
  avgKmPerDay: number
  places: number
  countries: number
  drivingMinutes: number
  fuelLiters: number
  /** l/100km; null when there is not enough data */
  consumption: number | null
  expensesEur: number
  expensesPerDayEur: number
  byCategory: Record<ExpenseCategory, number>
  kmByDay: { day: string; km: number }[]
}

const emptyCats = (): Record<ExpenseCategory, number> => ({
  combustivel: 0, alimentacao: 0, alojamento: 0, manutencao: 0, portagens: 0, atividades: 0, outros: 0,
})

/** Distance is the sum of recorded riding distances — never a straight-line estimate. */
export function computeTripStats(trip: Trip, entries: TripEntry[], expenses: Expense[], today = new Date()): TripStats {
  const sorted = [...entries].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const end = trip.endDate ? parseISO(trip.endDate) : today
  const lastEntry = sorted.at(-1)
  const effectiveEnd = trip.status === 'ongoing' && lastEntry ? parseISO(lastEntry.date) > end ? parseISO(lastEntry.date) : end : end
  const days = Math.max(1, differenceInCalendarDays(effectiveEnd, parseISO(trip.startDate)) + 1)
  const totalKm = sorted.reduce((s, e) => s + e.distanceKm, 0)
  const fuelEntries = sorted.filter((e) => e.fuelLiters && e.distanceKm > 0)
  const fuelLiters = sorted.reduce((s, e) => s + (e.fuelLiters ?? 0), 0)
  const fuelKm = fuelEntries.reduce((s, e) => s + e.distanceKm, 0)
  const byCategory = emptyCats()
  let expensesEur = 0
  for (const x of expenses) {
    const eur = toEur(x.amount, x.currency)
    byCategory[x.category] += eur
    expensesEur += eur
  }
  const kmMap = new Map<string, number>()
  for (const e of sorted) kmMap.set(e.date, (kmMap.get(e.date) ?? 0) + e.distanceKm)
  return {
    totalKm,
    days,
    avgKmPerDay: totalKm / days,
    places: new Set(sorted.map((e) => `${e.placeName}|${e.city}`)).size,
    countries: new Set(sorted.map((e) => e.country)).size,
    drivingMinutes: sorted.reduce((s, e) => s + (e.drivingMinutes ?? 0), 0),
    fuelLiters,
    consumption: fuelEntries.length >= 2 && fuelKm > 100 ? (fuelLiters / fuelKm) * 100 : null,
    expensesEur,
    expensesPerDayEur: expensesEur / days,
    byCategory,
    kmByDay: [...kmMap].map(([day, km]) => ({ day, km })),
  }
}

export const averageRating = (reviews: Pick<Review, 'rating'>[]) =>
  reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0

/** Expenses (converted to EUR) per day and category, sorted by date; for stacked charts. */
export function expensesByDay(expenses: Expense[]): ({ day: string; total: number } & Record<ExpenseCategory, number>)[] {
  const map = new Map<string, Record<ExpenseCategory, number>>()
  for (const x of expenses) {
    const row = map.get(x.date) ?? emptyCats()
    row[x.category] += toEur(x.amount, x.currency)
    map.set(x.date, row)
  }
  return [...map]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, cats]) => ({ day, ...cats, total: Object.values(cats).reduce((s, v) => s + v, 0) }))
}

/** Cumulative km by day. */
export const cumulativeKm = (kmByDay: { day: string; km: number }[]) => {
  let acc = 0
  return kmByDay.map((d) => ({ day: d.day, km: d.km, total: (acc += d.km) }))
}

/** Fuel consumption (l/100km) per entry that has both fuel and distance recorded. */
export const consumptionSeries = (entries: TripEntry[]) =>
  [...entries]
    .filter((e) => (e.fuelLiters ?? 0) > 0 && e.distanceKm >= 30)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .map((e) => ({ day: e.date, value: ((e.fuelLiters ?? 0) / e.distanceKm) * 100 }))

const csvCell = (v: string | number) => {
  const s = String(v)
  return /[";\n,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** CSV (comma separated, UTF-8) of a trip's expenses incl. EUR equivalent. */
export function expensesToCsv(expenses: Expense[], labels: Record<ExpenseCategory, string>): string {
  const head = [t('stats.csv.date'), t('stats.csv.category'), t('stats.csv.description'), t('stats.csv.amount'), t('stats.csv.currency'), t('stats.csv.eur')]
  const rows = [...expenses]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((x) => [x.date, labels[x.category], x.description, x.amount.toFixed(2), x.currency, toEur(x.amount, x.currency).toFixed(2)])
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
}
