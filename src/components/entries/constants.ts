import type { Place, TripEntry } from '@/types'

export const TIMEZONES = [
  'Europe/Lisbon', 'Europe/Madrid', 'Europe/Paris', 'Europe/Rome', 'Europe/Berlin', 'Europe/London', 'Africa/Casablanca', 'Asia/Dubai',
  'Asia/Bangkok', 'Asia/Ho_Chi_Minh', 'Asia/Vientiane', 'Asia/Phnom_Penh', 'Asia/Singapore', 'Asia/Kuala_Lumpur', 'Asia/Tokyo', 'Asia/Kolkata',
  'America/New_York', 'America/Los_Angeles', 'America/Sao_Paulo', 'Australia/Sydney',
]

export const COUNTRY_SUGGESTIONS = ['Portugal', 'Spain', 'France', 'Italy', 'Germany', 'Morocco', 'Thailand', 'Vietnam', 'Laos', 'Cambodia', 'Malaysia', 'India', 'Japan']

const norm = (s: string) => s.trim().toLowerCase()

/** Place that matches an entry by name, or by city + proximity. */
export function placeForEntry(places: Place[], e: Pick<TripEntry, 'placeName' | 'city' | 'lat' | 'lng'>): Place | undefined {
  return (
    places.find((p) => norm(p.name) === norm(e.placeName)) ??
    places.find((p) => norm(p.city) === norm(e.city) && Math.abs(p.lat - e.lat) < 0.02 && Math.abs(p.lng - e.lng) < 0.02)
  )
}
