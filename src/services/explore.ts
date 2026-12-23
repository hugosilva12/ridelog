import { differenceInCalendarDays, parseISO } from 'date-fns'
import type { Dataset, Motorcycle, Place, PlaceCategory, Post, Trip, TripEntry, TripType, User } from '@/types'
import { t } from '@/i18n'
import { placeRating } from './queries'

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/* ------------------------------ bike type ------------------------------ */

export const BIKE_TYPES = ['adventure', 'touring', 'naked', 'sport', 'custom', 'scooter', 'offroad', 'other'] as const
export type BikeType = (typeof BIKE_TYPES)[number]

const BIKE_RULES: [BikeType, RegExp][] = [
  ['offroad', /\b(crf|wr\s?\d|yz|kx|ktm\s?(exc|sx)|exc|enduro|motocross)\b/i],
  ['adventure', /(africa twin|gs\b|r\s?1[12]50 ?gs|adventure|adv\b|tenere|ténéré|v-?strom|vstrom|transalp|xt ?\d|tiger ?(800|900|1200)|multistrada|desert|himalayan|versys|nx ?\d|crosstourer|dl ?\d|tuareg|dominar|xre|trail|scrambler|g 310 gs|f ?(650|700|750|800|850) ?gs)/i],
  ['touring', /(gold ?wing|tour|k ?1[36]00|rt\b|gtl|road glide|street glide|electra|ultra|st ?1[13]00|tracer|ft\b|futura|trophy)/i],
  ['scooter', /(scooter|pcx|nmax|tmax|xmax|forza|sh ?\d{3}|vespa|burgman|lead|vision|click)/i],
  ['sport', /(cbr|r ?[1-9]\b|yzf|gsx-?r|ninja|panigale|rsv|s ?1000 ?rr|daytona|supersport)/i],
  ['custom', /(harley|sportster|softail|dyna|rebel|bobber|cruiser|shadow|vulcan|intruder|v-?star|indian|chief|scout|bolt|iron|fat boy|street bob)/i],
  ['naked', /(mt-?\d|z ?\d{3,4}|monster|street ?triple|speed triple|hornet|cb ?\d{3}|duke|naked|svartpilen|vitpilen|fz|xsr|z900|trident|gsx-?s|bonneville|speed twin)/i],
]

export function bikeTypeOf(bike?: Pick<Motorcycle, 'brand' | 'model' | 'displacementCc'>): BikeType {
  if (!bike) return 'other'
  const s = `${bike.brand} ${bike.model}`
  for (const [t, re] of BIKE_RULES) if (re.test(s)) return t
  if (/harley|indian/i.test(bike.brand)) return 'custom'
  return 'other'
}

/* ------------------------------ buckets ------------------------------ */

export type DurationBucket = 'short' | 'medium' | 'long'
export const durationLabel = (b: DurationBucket) => t(`explore.duration.${b}`)
export const bikeTypeLabel = (b: BikeType) => t(`explore.bike.${b}`)
export const durationBucket = (days: number): DurationBucket => (days <= 7 ? 'short' : days <= 21 ? 'medium' : 'long')

export type DistanceBucket = 'lt1000' | '1000-3000' | '3000-7000' | 'gt7000'
export const distanceLabel = (b: DistanceBucket) => t(`explore.distance.${b}`)
export const distanceBucket = (km: number): DistanceBucket => (km < 1000 ? 'lt1000' : km < 3000 ? '1000-3000' : km < 7000 ? '3000-7000' : 'gt7000')

/* ------------------------------ trip facts ------------------------------ */

export interface TripFacts {
  trip: Trip
  km: number
  days: number
  countries: string[]
  bikeType: BikeType
  rating: number // avg of entry ratings, 0 if none
  entries: TripEntry[]
  tags: string[]
}

export function tripDays(trip: Trip, entries: TripEntry[]): number {
  const dates = entries.map((e) => e.date).sort()
  const start = trip.startDate
  const end = trip.endDate ?? dates.at(-1) ?? start
  const last = dates.at(-1) && dates.at(-1)! > end ? dates.at(-1)! : end
  return Math.max(1, differenceInCalendarDays(parseISO(last), parseISO(start)) + 1)
}

export function tripFacts(d: Dataset, trip: Trip): TripFacts {
  const entries = d.tripEntries.filter((e) => e.tripId === trip.id)
  const rated = entries.filter((e) => e.rating)
  const bike = d.motorcycles.find((m) => m.id === trip.motorcycleId)
  return {
    trip,
    entries,
    km: entries.reduce((s, e) => s + e.distanceKm, 0),
    days: tripDays(trip, entries),
    countries: [...new Set([...trip.countries, ...entries.map((e) => e.country)].filter(Boolean))],
    bikeType: bikeTypeOf(bike),
    rating: rated.length ? rated.reduce((s, e) => s + (e.rating ?? 0), 0) / rated.length : 0,
    tags: [...new Set(entries.flatMap((e) => e.tags))],
  }
}

/* ------------------------------ filters ------------------------------ */

export interface ExploreFilters {
  country?: string
  bikeType?: BikeType
  tripType?: TripType
  duration?: DurationBucket
  distance?: DistanceBucket
  minRating?: number
  placeCategory?: PlaceCategory
}

export const emptyFilters: ExploreFilters = {}
export const activeFilterCount = (f: ExploreFilters) => Object.values(f).filter((v) => v !== undefined && v !== '' && v !== 0).length

export function filterTrips(d: Dataset, f: ExploreFilters, trips: Trip[] = d.trips.filter((t) => t.visibility === 'public')): TripFacts[] {
  return trips
    .map((t) => tripFacts(d, t))
    .filter((x) => {
      if (f.country && !x.countries.includes(f.country)) return false
      if (f.bikeType && x.bikeType !== f.bikeType) return false
      if (f.tripType && x.trip.tripType !== f.tripType) return false
      if (f.duration && durationBucket(x.days) !== f.duration) return false
      if (f.distance && distanceBucket(x.km) !== f.distance) return false
      if (f.minRating && x.rating < f.minRating) return false
      return true
    })
}

export type PlaceWithRating = Place & { avg: number; count: number }

export function filterPlaces(d: Dataset, f: ExploreFilters): PlaceWithRating[] {
  return d.places
    .map((p) => ({ ...p, ...placeRating(d, p.id) }))
    .filter((p) => {
      if (f.country && p.country !== f.country) return false
      if (f.placeCategory && p.category !== f.placeCategory) return false
      if (f.minRating && p.avg < f.minRating) return false
      return true
    })
}

export const allCountries = (d: Dataset): string[] =>
  [...new Set([...d.trips.flatMap((t) => t.countries), ...d.tripEntries.map((e) => e.country), ...d.places.map((p) => p.country)].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt'))

/* ------------------------------ search ------------------------------ */

export interface SearchResults {
  trips: Trip[]
  users: User[]
  places: Place[]
  entries: TripEntry[]
  total: number
}

const has = (q: string, ...fields: (string | string[] | undefined)[]) =>
  norm(fields.flat().filter(Boolean).join(' ')).includes(q)

/** Global search: public trips, users, places, and entries of public trips (title / place / city / tags). */
export function searchAll(d: Dataset, query: string, limit = 8): SearchResults {
  const q = norm(query)
  if (q.length < 2) return { trips: [], users: [], places: [], entries: [], total: 0 }
  const pub = new Set(d.trips.filter((t) => t.visibility === 'public').map((t) => t.id))
  const trips = d.trips.filter((t) => pub.has(t.id) && has(q, t.title, t.description, t.startPlace, t.plannedDestination, t.countries))
  const users = d.users.filter((u) => has(q, u.name, u.username, u.originCity, u.originCountry, u.bio))
  const places = d.places.filter((p) => has(q, p.name, p.city, p.country, p.description, p.category))
  const entries = d.tripEntries.filter((e) => pub.has(e.tripId) && has(q, e.title, e.placeName, e.city, e.country, e.tags))
  return {
    trips: trips.slice(0, limit), users: users.slice(0, limit), places: places.slice(0, limit), entries: entries.slice(0, limit),
    total: trips.length + users.length + places.length + entries.length,
  }
}

/* ------------------------------ editorial sections ------------------------------ */

export function popularTrips(d: Dataset, facts: TripFacts[], n = 6): TripFacts[] {
  const score = (x: TripFacts) =>
    d.likes.filter((l) => l.targetType === 'trip' && l.targetId === x.trip.id).length * 3 +
    d.comments.filter((c) => c.targetType === 'trip' && c.targetId === x.trip.id).length * 2 +
    x.entries.length + x.km / 1000 + (x.trip.status === 'ongoing' ? 2 : 0)
  return [...facts].sort((a, b) => score(b) - score(a)).slice(0, n)
}

export interface SuggestedRider { user: User; bike?: Motorcycle; km: number; trips: number; followers: number; cover: string }

export function suggestedRiders(d: Dataset, meId: string | undefined, n = 6): SuggestedRider[] {
  const followed = new Set(d.follows.filter((f) => f.followerId === meId).map((f) => f.followeeId))
  return d.users
    .filter((u) => u.id !== meId)
    .map((u) => {
      const trips = d.trips.filter((t) => t.authorId === u.id && t.visibility === 'public')
      const ids = new Set(trips.map((t) => t.id))
      const km = d.tripEntries.filter((e) => ids.has(e.tripId)).reduce((s, e) => s + e.distanceKm, 0)
      const bike = d.motorcycles.find((m) => m.id === u.mainMotorcycleId) ?? d.motorcycles.find((m) => m.ownerId === u.id)
      return {
        user: u, bike, km, trips: trips.length, followers: d.follows.filter((f) => f.followeeId === u.id).length,
        cover: u.cover || trips[0]?.cover || '',
      }
    })
    .sort((a, b) => Number(followed.has(a.user.id)) - Number(followed.has(b.user.id)) || b.km - a.km || b.followers - a.followers)
    .slice(0, n)
}

export interface Destination { country: string; trips: number; places: number; photo: string }

export function destinations(d: Dataset, n = 6): Destination[] {
  const map = new Map<string, Destination>()
  const get = (c: string) => map.get(c) ?? (map.set(c, { country: c, trips: 0, places: 0, photo: '' }), map.get(c)!)
  for (const t of d.trips.filter((x) => x.visibility === 'public')) {
    for (const c of t.countries) {
      const x = get(c)
      x.trips++
      x.photo ||= t.cover
    }
  }
  for (const p of d.places) {
    const x = get(p.country)
    x.places++
    x.photo ||= p.photos[0] ?? ''
  }
  return [...map.values()].filter((x) => x.country).sort((a, b) => b.trips + b.places - (a.trips + a.places)).slice(0, n)
}

export interface RoadInfo extends PlaceWithRating { roadQuality: number; difficulty: number; scenic: number }

export function amazingRoads(d: Dataset, f: ExploreFilters = {}, n = 6): RoadInfo[] {
  const m = (xs: (number | undefined)[]) => {
    const v = xs.filter((x): x is number => !!x)
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0
  }
  return filterPlaces(d, { ...f, placeCategory: undefined })
    .filter((p) => p.category === 'estrada')
    .map((p) => {
      const rs = d.reviews.filter((r) => r.placeId === p.id)
      return { ...p, roadQuality: m(rs.map((r) => r.features.roadQuality)), difficulty: m(rs.map((r) => r.features.difficulty)), scenic: m(rs.map((r) => r.features.scenic)) }
    })
    .sort((a, b) => b.avg - a.avg || b.count - a.count)
    .slice(0, n)
}

export interface CommunityPhoto { id: string; src: string; title: string; placeName: string; country: string; authorId: string; href: string; date: string; kind: 'entry' | 'post' }

export function communityPhotos(d: Dataset, f: ExploreFilters = {}, n = 18): CommunityPhoto[] {
  const pubTrips = new Set(d.trips.filter((t) => t.visibility === 'public').map((t) => t.id))
  const out: CommunityPhoto[] = []
  for (const e of d.tripEntries) {
    if (!pubTrips.has(e.tripId)) continue
    if (f.country && e.country !== f.country) continue
    e.photos.forEach((src, i) => out.push({ id: `${e.id}#${i}`, src, title: e.title, placeName: e.placeName, country: e.country, authorId: e.authorId, href: `/entries/${e.id}`, date: e.date, kind: 'entry' }))
  }
  const posts: Post[] = d.posts.filter((p) => !p.tripId || pubTrips.has(p.tripId))
  for (const p of posts) {
    if (f.country && p.country !== f.country) continue
    p.photos.forEach((src, i) => out.push({ id: `${p.id}#${i}`, src, title: p.text.slice(0, 80), placeName: p.placeName, country: p.country, authorId: p.authorId, href: p.entryId ? `/entries/${p.entryId}` : p.tripId ? `/trips/${p.tripId}` : '/feed', date: p.createdAt.slice(0, 10), kind: 'post' }))
  }
  const seen = new Set<string>()
  return out
    .filter((p) => (seen.has(p.src) ? false : (seen.add(p.src), true)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, n)
}
