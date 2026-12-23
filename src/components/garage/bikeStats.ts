import { entriesOf } from '@/services/queries'
import type { Dataset } from '@/types'

export function bikeStats(d: Dataset, bikeId: string) {
  const trips = d.trips.filter((t) => t.motorcycleId === bikeId)
  const entries = trips.flatMap((t) => entriesOf(d, t.id))
  return {
    trips,
    count: trips.length,
    km: entries.reduce((s, e) => s + e.distanceKm, 0),
    countries: new Set(entries.map((e) => e.country)).size,
    days: new Set(entries.map((e) => e.date)).size,
  }
}
