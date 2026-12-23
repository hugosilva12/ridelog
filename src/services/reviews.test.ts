import { describe, expect, it } from 'vitest'
import type { Place, Review } from '@/types'
import { filterReviews, findMatchingPlace, ratingDistribution, sortReviews, summarizeReviews } from './reviews'

const rev = (o: Partial<Review>): Review => ({
  id: 'r', placeId: 'p1', authorId: 'u1', rating: 5, title: 't', comment: 'c', photos: [], visitDate: '2026-01-01', priceLevel: 2,
  recommended: true, bikerFriendly: true, features: { secureParking: true, pavedAccess: true, offroadAccess: false, gearSpace: false },
  helpfulBy: [], createdAt: '2026-01-01T00:00:00Z', ...o,
})
const place: Place = { id: 'p1', name: 'Khao Soi Mae Sai', category: 'restaurante', country: 'Tailândia', city: 'Chiang Mai', lat: 18.79, lng: 98.98, description: '', photos: [] }

describe('reviews service', () => {
  it('computes distribution 5..1', () => {
    const d = ratingDistribution([rev({ rating: 5 }), rev({ rating: 5 }), rev({ rating: 3 }), rev({ rating: 1 })])
    expect(d.map((x) => x.count)).toEqual([2, 0, 1, 0, 1])
    expect(d[0].pct).toBe(50)
  })
  it('handles empty', () => {
    const s = summarizeReviews([])
    expect(s.average).toBe(0)
    expect(s.recommendedPct).toBe(0)
  })
  it('summarizes percentages and road scores', () => {
    const s = summarizeReviews([
      rev({ rating: 4, recommended: false, features: { secureParking: true, pavedAccess: true, offroadAccess: false, gearSpace: false, roadQuality: 4 } }),
      rev({ rating: 2, features: { secureParking: false, pavedAccess: true, offroadAccess: false, gearSpace: false, roadQuality: 2 } }),
    ])
    expect(s.average).toBe(3)
    expect(s.recommendedPct).toBe(50)
    expect(s.secureParkingPct).toBe(50)
    expect(s.pavedAccessPct).toBe(100)
    expect(s.roadQuality).toBe(3)
    expect(s.scenic).toBe(0)
  })
  it('sorts', () => {
    const a = rev({ id: 'a', rating: 3, helpfulBy: ['x', 'y'], createdAt: '2026-01-01' })
    const b = rev({ id: 'b', rating: 5, helpfulBy: [], createdAt: '2026-02-01' })
    expect(sortReviews([a, b], 'helpful')[0].id).toBe('a')
    expect(sortReviews([a, b], 'best')[0].id).toBe('b')
    expect(sortReviews([a, b], 'recent')[0].id).toBe('b')
  })
  it('filters by category and query (accent-insensitive)', () => {
    const places = new Map([[place.id, place]])
    const rs = [rev({ id: 'a' })]
    expect(filterReviews(rs, places, () => 'Ana', { query: 'tailandia' })).toHaveLength(1)
    expect(filterReviews(rs, places, () => 'Ana', { category: 'hotel' })).toHaveLength(0)
    expect(filterReviews(rs, places, () => 'Ana', { mineOnly: true, userId: 'zz' })).toHaveLength(0)
  })
  it('matches existing place by name+city or proximity', () => {
    expect(findMatchingPlace([place], { name: 'khao soi mae sai', city: 'chiang mai' })?.id).toBe('p1')
    expect(findMatchingPlace([place], { name: 'Khao Soi Mae Sai', lat: 18.791, lng: 98.981 })?.id).toBe('p1')
    expect(findMatchingPlace([place], { name: 'Khao Soi Mae Sai', city: 'Bangkok', lat: 13.7, lng: 100.5 })).toBeUndefined()
  })
})
