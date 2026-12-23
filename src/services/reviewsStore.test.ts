import { describe, expect, it } from 'vitest'
import { useDataStore } from '@/stores/dataStore'
import { findMatchingPlace, summarizeReviews } from './reviews'

describe('Chiang Mai restaurant review flow', () => {
  it('creates a place and a review that appear in the store and are summarized', () => {
    const s = useDataStore.getState()
    const placeId = s.addPlace({ name: 'Khao Soi Khun Yai', category: 'restaurante', country: 'Tailândia', city: 'Chiang Mai', lat: 18.79, lng: 98.98, description: '', photos: [] })
    const reviewId = s.addReview({ placeId, authorId: 'u-sean', rating: 5, title: 'Melhor khao soi', comment: '', photos: [], visitDate: '2026-11-20', priceLevel: 1, recommended: true, bikerFriendly: true, features: { secureParking: true, pavedAccess: true, offroadAccess: false, gearSpace: true } })
    const d = useDataStore.getState().data
    expect(findMatchingPlace(d.places, { name: 'khao soi khun yai', city: 'Chiang Mai' })?.id).toBe(placeId)
    const rs = d.reviews.filter((r) => r.placeId === placeId)
    expect(rs.map((r) => r.id)).toEqual([reviewId])
    expect(summarizeReviews(rs).average).toBe(5)
  })
})
