import type { Place, PlaceCategory, Review } from '@/types'

export type ReviewSort = 'helpful' | 'recent' | 'best'

export const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)

/** Distribution keyed 5..1 with counts. */
export function ratingDistribution(reviews: Pick<Review, 'rating'>[]): { stars: number; count: number; pct: number }[] {
  const total = reviews.length
  return [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => Math.round(r.rating) === stars).length
    return { stars, count, pct: total ? (count / total) * 100 : 0 }
  })
}

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0)

export interface PlaceReviewSummary {
  count: number
  average: number
  distribution: ReturnType<typeof ratingDistribution>
  recommendedPct: number
  bikerFriendlyPct: number
  secureParkingPct: number
  pavedAccessPct: number
  offroadAccessPct: number
  gearSpacePct: number
  roadQuality: number
  difficulty: number
  scenic: number
  avgPriceLevel: number
}

export function summarizeReviews(reviews: Review[]): PlaceReviewSummary {
  const n = reviews.length
  const num = (pick: (r: Review) => number | undefined) => avg(reviews.map(pick).filter((x): x is number => typeof x === 'number' && x > 0))
  return {
    count: n,
    average: avg(reviews.map((r) => r.rating)),
    distribution: ratingDistribution(reviews),
    recommendedPct: pct(reviews.filter((r) => r.recommended).length, n),
    bikerFriendlyPct: pct(reviews.filter((r) => r.bikerFriendly).length, n),
    secureParkingPct: pct(reviews.filter((r) => r.features.secureParking).length, n),
    pavedAccessPct: pct(reviews.filter((r) => r.features.pavedAccess).length, n),
    offroadAccessPct: pct(reviews.filter((r) => r.features.offroadAccess).length, n),
    gearSpacePct: pct(reviews.filter((r) => r.features.gearSpace).length, n),
    roadQuality: num((r) => r.features.roadQuality),
    difficulty: num((r) => r.features.difficulty),
    scenic: num((r) => r.features.scenic),
    avgPriceLevel: avg(reviews.map((r) => r.priceLevel)),
  }
}

export function sortReviews(reviews: Review[], sort: ReviewSort): Review[] {
  const r = [...reviews]
  if (sort === 'helpful') return r.sort((a, b) => b.helpfulBy.length - a.helpfulBy.length || b.createdAt.localeCompare(a.createdAt))
  if (sort === 'best') return r.sort((a, b) => b.rating - a.rating || b.helpfulBy.length - a.helpfulBy.length)
  return r.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Categories where road-specific scores (quality / difficulty / scenic) make sense. */
export const ROAD_CATEGORIES: PlaceCategory[] = ['estrada', 'miradouro', 'ponto-interesse']
export const hasRoadFeatures = (c: PlaceCategory) => ROAD_CATEGORIES.includes(c)

export const priceLabel = (level: number) => '€'.repeat(Math.min(4, Math.max(1, level)))

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export interface ReviewFilter { category?: PlaceCategory | 'all'; query?: string; mineOnly?: boolean; userId?: string }

export function filterReviews(
  reviews: Review[],
  places: Map<string, Place>,
  authorName: (id: string) => string,
  f: ReviewFilter,
): Review[] {
  const q = norm(f.query ?? '')
  return reviews.filter((r) => {
    const p = places.get(r.placeId)
    if (!p) return false
    if (f.mineOnly && r.authorId !== f.userId) return false
    if (f.category && f.category !== 'all' && p.category !== f.category) return false
    if (!q) return true
    return norm([p.name, p.city, p.country, r.title, r.comment, authorName(r.authorId)].join(' ')).includes(q)
  })
}

/** Rough distance in km between two points (haversine). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Find an existing place matching name (and nearby / same city) to avoid duplicates. */
export function findMatchingPlace(places: Place[], q: { name: string; city?: string; lat?: number; lng?: number }, radiusKm = 2): Place | undefined {
  const name = norm(q.name)
  if (!name) return undefined
  return places.find((p) => {
    if (norm(p.name) !== name) return false
    const sameCity = q.city ? norm(p.city) === norm(q.city) : false
    const near = q.lat != null && q.lng != null ? distanceKm(p, { lat: q.lat, lng: q.lng }) <= radiusKm : false
    return sameCity || near
  })
}

import type { EntryType } from '@/types'
export const ENTRY_TO_PLACE_CATEGORY: Partial<Record<EntryType, PlaceCategory>> = {
  restaurante: 'restaurante', alojamento: 'hotel', miradouro: 'miradouro', estrada: 'estrada', abastecimento: 'posto-combustivel',
  manutencao: 'oficina', monumento: 'ponto-interesse', aventura: 'ponto-interesse', paragem: 'ponto-interesse', outro: 'ponto-interesse',
}
