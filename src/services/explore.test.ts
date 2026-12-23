import { describe, expect, it } from 'vitest'
import type { Dataset, Motorcycle, Place, Trip, TripEntry, User } from '@/types'
import { activeFilterCount, bikeTypeOf, distanceBucket, durationBucket, filterTrips, searchAll, tripDays, amazingRoads, destinations } from './explore'

const user = { id: 'u1', username: 'ana', name: 'Ana Rider', originCity: 'Porto', originCountry: 'Portugal', bio: '' } as User
const bike = { id: 'b1', ownerId: 'u1', brand: 'Honda', model: 'Africa Twin', displacementCc: 1100 } as Motorcycle
const trip = (o: Partial<Trip>): Trip => ({ id: 't1', authorId: 'u1', title: 'Norte da Tailândia', description: '', cover: '', startDate: '2026-01-01', endDate: '2026-01-10', motorcycleId: 'b1', countries: ['Tailândia'], startPlace: 'Chiang Mai', plannedDestination: 'Pai', visibility: 'public', status: 'completed', tripType: 'aventura', timezone: 'Asia/Bangkok', ...o })
const entry = (o: Partial<TripEntry>): TripEntry => ({ id: 'e1', tripId: 't1', authorId: 'u1', title: 'Khao soi', date: '2026-01-02', time: '12:00', timezone: '', placeName: 'Mae Sai', country: 'Tailândia', city: 'Chiang Mai', lat: 18, lng: 99, description: '', photos: ['a.jpg'], distanceKm: 300, weather: '', mood: '', tags: ['comida'], type: 'restaurante', createdAt: '', rating: 4, ...o })
const place: Place = { id: 'p1', name: 'Mae Hong Son Loop', category: 'estrada', country: 'Tailândia', city: 'Mae Hong Son', lat: 19, lng: 98, description: '', photos: [] }
const d = {
  users: [user], motorcycles: [bike], trips: [trip({}), trip({ id: 't2', visibility: 'private', title: 'Segredo' })], tripEntries: [entry({}), entry({ id: 'e2', tripId: 't2', title: 'Escondido' })],
  places: [place], reviews: [{ id: 'r1', placeId: 'p1', rating: 5, features: { roadQuality: 4, difficulty: 3, scenic: 5 } }], likes: [], comments: [], follows: [], posts: [],
} as unknown as Dataset

describe('explore service', () => {
  it('maps bike types', () => {
    expect(bikeTypeOf(bike)).toBe('adventure')
    expect(bikeTypeOf({ brand: 'Harley-Davidson', model: 'Sportster', displacementCc: 1200 })).toBe('custom')
    expect(bikeTypeOf(undefined)).toBe('other')
  })
  it('buckets', () => {
    expect(durationBucket(7)).toBe('short'); expect(durationBucket(8)).toBe('medium'); expect(durationBucket(22)).toBe('long')
    expect(distanceBucket(999)).toBe('lt1000'); expect(distanceBucket(3000)).toBe('3000-7000'); expect(distanceBucket(9000)).toBe('gt7000')
  })
  it('computes trip days', () => {
    expect(tripDays(trip({}), [])).toBe(10)
  })
  it('filters only public trips with filters', () => {
    expect(filterTrips(d, {})).toHaveLength(1)
    expect(filterTrips(d, { country: 'Portugal' })).toHaveLength(0)
    expect(filterTrips(d, { bikeType: 'adventure', duration: 'medium', tripType: 'aventura', minRating: 4 })).toHaveLength(1)
    expect(filterTrips(d, { minRating: 5 })).toHaveLength(0)
    expect(activeFilterCount({ country: 'X', minRating: 0 })).toBe(1)
  })
  it('searches grouped, ignoring accents and private trips', () => {
    const r = searchAll(d, 'tailandia')
    expect(r.trips).toHaveLength(1)
    expect(r.entries.map((e) => e.id)).toEqual(['e1'])
    expect(searchAll(d, 'segredo').trips).toHaveLength(0)
    expect(searchAll(d, 'ana').users).toHaveLength(1)
    expect(searchAll(d, 'comida').entries).toHaveLength(1)
    expect(searchAll(d, 'a').total).toBe(0)
  })
  it('roads and destinations', () => {
    const roads = amazingRoads(d)
    expect(roads[0].scenic).toBe(5)
    expect(destinations(d)[0].country).toBe('Tailândia')
  })
})
