import { z } from 'zod'
import { DATA_VERSION, ENTRY_TYPES, EXPENSE_CATEGORIES, PLACE_CATEGORIES, type Dataset } from '@/types'

const id = z.string().min(1)
const iso = z.string().min(4)
const lat = z.number().min(-90).max(90)
const lng = z.number().min(-180).max(180)

const user = z.object({
  id, username: z.string().min(2), name: z.string().min(1), avatar: z.string(), cover: z.string(), bio: z.string(),
  originCountry: z.string(), originCity: z.string(),
  currentLocation: z.object({ name: z.string(), country: z.string(), lat, lng }).optional(),
  onTrip: z.boolean(), joinedAt: iso, mainMotorcycleId: z.string().optional(), email: z.string(),
})
const motorcycle = z.object({
  id, ownerId: id, brand: z.string(), model: z.string(), year: z.number().int(), displacementCc: z.number(), color: z.string(),
  nickname: z.string(), odometerKm: z.number().nonnegative(), acquiredAt: z.string(), photos: z.array(z.string()),
  description: z.string(), accessories: z.array(z.string()), modifications: z.array(z.string()), tires: z.string(),
  tankLiters: z.number().positive(), isPrimary: z.boolean(),
})
const trip = z.object({
  id, authorId: id, title: z.string().min(1), description: z.string(), cover: z.string(), startDate: z.string(),
  endDate: z.string().optional(), motorcycleId: z.string(), countries: z.array(z.string()), startPlace: z.string(),
  plannedDestination: z.string(), visibility: z.enum(['public', 'private']), status: z.enum(['planning', 'ongoing', 'completed']),
  tripType: z.enum(['aventura', 'estrada', 'off-road', 'touring', 'urbano']), timezone: z.string(),
})
const entry = z.object({
  id, tripId: id, authorId: id, title: z.string().min(1), date: z.string(), time: z.string(), timezone: z.string(),
  placeName: z.string(), country: z.string(), city: z.string(), lat, lng, description: z.string(), photos: z.array(z.string()),
  distanceKm: z.number().nonnegative(), odometerKm: z.number().optional(), temperatureC: z.number().optional(),
  weather: z.string(), mood: z.string(), tags: z.array(z.string()), rating: z.number().min(1).max(5).optional(),
  type: z.enum(ENTRY_TYPES), drivingMinutes: z.number().optional(), fuelLiters: z.number().optional(), createdAt: iso,
})
const place = z.object({
  id, name: z.string(), category: z.enum(PLACE_CATEGORIES), country: z.string(), city: z.string(), lat, lng,
  description: z.string(), photos: z.array(z.string()),
})
const review = z.object({
  id, placeId: id, authorId: id, tripEntryId: z.string().optional(), rating: z.number().min(1).max(5), title: z.string(),
  comment: z.string(), photos: z.array(z.string()), visitDate: z.string(), priceLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  recommended: z.boolean(), bikerFriendly: z.boolean(),
  features: z.object({
    secureParking: z.boolean(), pavedAccess: z.boolean(), offroadAccess: z.boolean(), gearSpace: z.boolean(),
    roadQuality: z.number().optional(), difficulty: z.number().optional(), scenic: z.number().optional(),
  }),
  helpfulBy: z.array(z.string()), createdAt: iso,
})
const post = z.object({
  id, authorId: id, tripId: z.string().optional(), entryId: z.string().optional(), text: z.string(), photos: z.array(z.string()),
  placeName: z.string(), country: z.string(), lat: lat.optional(), lng: lng.optional(), localDateTime: z.string(), timezone: z.string(),
  tripDay: z.number().optional(), distanceKm: z.number().optional(), tags: z.array(z.string()), createdAt: iso,
})
const comment = z.object({
  id, targetType: z.enum(['post', 'trip', 'entry']), targetId: id, authorId: id, text: z.string(), parentId: z.string().optional(), createdAt: iso,
})
const like = z.object({ userId: id, targetType: z.enum(['post', 'comment', 'entry', 'trip']), targetId: id, createdAt: iso })
const follow = z.object({ followerId: id, followeeId: id, createdAt: iso })
const save = z.object({ userId: id, postId: id, createdAt: iso })
const notification = z.object({
  id, userId: id, type: z.enum(['like', 'comment', 'follow', 'mention', 'reply', 'trip']), actorId: id,
  targetType: z.enum(['post', 'trip', 'entry', 'user', 'review']).optional(), targetId: z.string().optional(),
  text: z.string(), createdAt: iso, read: z.boolean(),
})
const message = z.object({ id, fromId: id, toId: id, text: z.string(), createdAt: iso, read: z.boolean() })
const expense = z.object({
  id, tripId: id, authorId: id, date: z.string(), category: z.enum(EXPENSE_CATEGORIES), amount: z.number().nonnegative(),
  currency: z.enum(['EUR', 'THB', 'USD', 'GBP', 'VND', 'LAK']), description: z.string(),
})
const routes = z.object({
  type: z.literal('FeatureCollection'),
  features: z.array(z.object({
    type: z.literal('Feature'),
    properties: z.object({ tripId: z.string(), name: z.string(), approximate: z.boolean(), day: z.number().optional() }),
    geometry: z.object({ type: z.literal('LineString'), coordinates: z.array(z.tuple([z.number(), z.number()])) }),
  })),
})

export const datasetSchema = z.object({
  version: z.number().int(),
  users: z.array(user), motorcycles: z.array(motorcycle), trips: z.array(trip), tripEntries: z.array(entry),
  places: z.array(place), reviews: z.array(review), posts: z.array(post), comments: z.array(comment),
  likes: z.array(like), follows: z.array(follow), saves: z.array(save), notifications: z.array(notification),
  messages: z.array(message), expenses: z.array(expense), routes,
})

export type ValidationResult = { ok: true; data: Dataset } | { ok: false; errors: string[] }

/** Referential integrity checks on top of the structural schema. */
export function checkIntegrity(d: Dataset): string[] {
  const errs: string[] = []
  const ids = (a: { id: string }[]) => new Set(a.map((x) => x.id))
  const users = ids(d.users), trips = ids(d.trips), bikes = ids(d.motorcycles), places = ids(d.places), posts = ids(d.posts)
  for (const m of d.motorcycles) if (!users.has(m.ownerId)) errs.push(`Mota ${m.id}: dono inexistente (${m.ownerId})`)
  for (const t of d.trips) {
    if (!users.has(t.authorId)) errs.push(`Viagem ${t.id}: autor inexistente`)
    if (t.motorcycleId && !bikes.has(t.motorcycleId)) errs.push(`Viagem ${t.id}: mota inexistente`)
  }
  for (const e of d.tripEntries) if (!trips.has(e.tripId)) errs.push(`Registo ${e.id}: viagem inexistente`)
  for (const r of d.reviews) if (!places.has(r.placeId)) errs.push(`Avaliação ${r.id}: lugar inexistente`)
  for (const p of d.posts) if (!users.has(p.authorId)) errs.push(`Publicação ${p.id}: autor inexistente`)
  for (const c of d.comments) if (c.targetType === 'post' && !posts.has(c.targetId)) errs.push(`Comentário ${c.id}: publicação inexistente`)
  for (const x of d.expenses) if (!trips.has(x.tripId)) errs.push(`Despesa ${x.id}: viagem inexistente`)
  return errs.slice(0, 20)
}

export function validateDataset(raw: unknown): ValidationResult {
  const parsed = datasetSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.slice(0, 12).map((i) => `${i.path.join('.')}: ${i.message}`) }
  }
  const data = migrate(parsed.data as Dataset)
  const integrity = checkIntegrity(data)
  if (integrity.length) return { ok: false, errors: integrity }
  return { ok: true, data }
}

/** Simple versioned migrations. Add steps here when DATA_VERSION grows. */
export function migrate(d: Dataset): Dataset {
  const out = { ...d }
  // v1 is current; future: if (out.version < 2) { ...; out.version = 2 }
  out.version = DATA_VERSION
  return out
}
