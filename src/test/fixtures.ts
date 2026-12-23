import { DATA_VERSION, type Dataset, type TripEntry } from '@/types'

export const makeEntry = (over: Partial<TripEntry> & { id: string }): TripEntry => ({
  tripId: 't1', authorId: 'u1', title: 'Etapa', date: '2026-03-01', time: '09:00', timezone: 'Europe/Lisbon',
  placeName: 'Local', country: 'Portugal', city: 'Porto', lat: 41, lng: -8, description: '', photos: [],
  distanceKm: 100, weather: 'Sol', mood: 'Feliz', tags: [], type: 'paragem', createdAt: '2026-03-01T09:00:00Z', ...over,
})

/** Small self-contained dataset for tests (independent of the demo JSON seeds). */
export function buildFixture(): Dataset {
  return {
    version: DATA_VERSION,
    users: [
      { id: 'u1', username: 'ana', name: 'Ana Rider', avatar: '', cover: '', bio: '', originCountry: 'Portugal', originCity: 'Porto', onTrip: false, joinedAt: '2025-01-01T00:00:00Z', email: 'ana@example.com' },
      { id: 'u2', username: 'rui', name: 'Rui Moto', avatar: '', cover: '', bio: '', originCountry: 'Portugal', originCity: 'Lisboa', onTrip: false, joinedAt: '2025-01-02T00:00:00Z', email: 'rui@example.com' },
    ],
    motorcycles: [
      { id: 'b1', ownerId: 'u1', brand: 'Honda', model: 'Africa Twin', year: 2022, displacementCc: 1100, color: 'Vermelho', nickname: 'Rex', odometerKm: 12000, acquiredAt: '2022-05-01', photos: [], description: '', accessories: [], modifications: [], tires: '', tankLiters: 18, isPrimary: true },
      { id: 'b2', ownerId: 'u1', brand: 'Yamaha', model: 'Ténéré', year: 2021, displacementCc: 700, color: 'Azul', nickname: 'Blue', odometerKm: 8000, acquiredAt: '2021-05-01', photos: [], description: '', accessories: [], modifications: [], tires: '', tankLiters: 16, isPrimary: false },
    ],
    trips: [
      { id: 't1', authorId: 'u1', title: 'Norte de Portugal', description: '', cover: '', startDate: '2026-03-01', endDate: '2026-03-03', motorcycleId: 'b1', countries: ['Portugal'], startPlace: 'Porto', plannedDestination: 'Gerês', visibility: 'public', status: 'completed', tripType: 'estrada', timezone: 'Europe/Lisbon' },
    ],
    tripEntries: [
      makeEntry({ id: 'e1' }),
      makeEntry({ id: 'e2', date: '2026-03-02', distanceKm: 150, city: 'Braga', placeName: 'Bom Jesus' }),
    ],
    places: [],
    reviews: [],
    posts: [
      { id: 'p1', authorId: 'u1', tripId: 't1', entryId: 'e1', text: 'Boa estrada', photos: [], placeName: 'Porto', country: 'Portugal', localDateTime: '2026-03-01T09:00', timezone: 'Europe/Lisbon', tags: [], createdAt: '2026-03-01T09:00:00Z' },
    ],
    comments: [],
    likes: [],
    follows: [],
    saves: [],
    notifications: [],
    messages: [],
    expenses: [
      { id: 'x1', tripId: 't1', authorId: 'u1', date: '2026-03-01', category: 'combustivel', amount: 30, currency: 'EUR', description: 'Gasolina' },
    ],
    routes: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { tripId: 't1', name: 'Rota', approximate: false }, geometry: { type: 'LineString', coordinates: [[-8, 41], [-8.4, 41.5]] } }] },
  }
}
