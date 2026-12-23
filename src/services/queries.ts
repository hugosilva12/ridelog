import type { Dataset, Place, Review, Trip, TripEntry } from '@/types'
import { averageRating } from './stats'

export const entriesOf = (d: Dataset, tripId: string): TripEntry[] =>
  d.tripEntries.filter((e) => e.tripId === tripId).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

export const lastEntry = (d: Dataset, tripId: string) => entriesOf(d, tripId).at(-1)

export const placeReviews = (d: Dataset, placeId: string): Review[] => d.reviews.filter((r) => r.placeId === placeId)

export const placeRating = (d: Dataset, placeId: string) => {
  const rs = placeReviews(d, placeId)
  return { avg: averageRating(rs), count: rs.length }
}

export const topPlaces = (d: Dataset, n = 6): (Place & { avg: number; count: number })[] =>
  d.places
    .map((p) => ({ ...p, ...placeRating(d, p.id) }))
    .filter((p) => p.count > 0)
    .sort((a, b) => b.avg - a.avg || b.count - a.count)
    .slice(0, n)

export const publicTrips = (d: Dataset): Trip[] => d.trips.filter((t) => t.visibility === 'public')

export const followersOf = (d: Dataset, userId: string) => d.follows.filter((f) => f.followeeId === userId).length
export const followingOf = (d: Dataset, userId: string) => d.follows.filter((f) => f.followerId === userId).length
export const isFollowing = (d: Dataset, a: string, b: string) => d.follows.some((f) => f.followerId === a && f.followeeId === b)

export const likesOf = (d: Dataset, type: string, id: string) => d.likes.filter((l) => l.targetType === type && l.targetId === id)
export const commentsOf = (d: Dataset, type: string, id: string) => d.comments.filter((c) => c.targetType === type && c.targetId === id)

export interface UserStats {
  km: number; countries: number; days: number; trips: number; places: number; reviews: number
}
export function userStats(d: Dataset, userId: string): UserStats {
  const trips = d.trips.filter((t) => t.authorId === userId)
  const ids = new Set(trips.map((t) => t.id))
  const entries = d.tripEntries.filter((e) => ids.has(e.tripId))
  const dates = new Set(entries.map((e) => e.date))
  return {
    km: entries.reduce((s, e) => s + e.distanceKm, 0),
    countries: new Set(entries.map((e) => e.country)).size,
    days: dates.size,
    trips: trips.length,
    places: new Set(entries.map((e) => `${e.placeName}|${e.city}`)).size,
    reviews: d.reviews.filter((r) => r.authorId === userId).length,
  }
}
