// RIDELOG domain types. All ids are strings. Dates: ISO 8601 (date: YYYY-MM-DD, time: HH:mm).

export type TripStatus = 'planning' | 'ongoing' | 'completed'
export type Visibility = 'public' | 'private'
export type TripType = 'aventura' | 'estrada' | 'off-road' | 'touring' | 'urbano'

export const ENTRY_TYPES = [
  'paragem',
  'estrada',
  'restaurante',
  'alojamento',
  'miradouro',
  'monumento',
  'abastecimento',
  'manutencao',
  'aventura',
  'outro',
] as const
export type EntryType = (typeof ENTRY_TYPES)[number]

export const PLACE_CATEGORIES = [
  'restaurante',
  'cafe',
  'hotel',
  'hostel',
  'estrada',
  'miradouro',
  'oficina',
  'posto-combustivel',
  'campismo',
  'ponto-interesse',
] as const
export type PlaceCategory = (typeof PLACE_CATEGORIES)[number]

export const EXPENSE_CATEGORIES = [
  'combustivel',
  'alimentacao',
  'alojamento',
  'manutencao',
  'portagens',
  'atividades',
  'outros',
] as const
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export type Currency = 'EUR' | 'THB' | 'USD' | 'GBP' | 'VND' | 'LAK'

export interface GeoPoint {
  lat: number
  lng: number
}

export interface User {
  id: string
  username: string // without @
  name: string
  avatar: string
  cover: string
  bio: string
  originCountry: string
  originCity: string
  currentLocation?: { name: string; country: string; lat: number; lng: number }
  onTrip: boolean
  joinedAt: string // ISO
  mainMotorcycleId?: string
  /** simple mock-auth fields; no password stored in seeds */
  email: string
}

export interface Motorcycle {
  id: string
  ownerId: string
  brand: string
  model: string
  year: number
  displacementCc: number
  color: string
  nickname: string
  odometerKm: number
  acquiredAt: string // YYYY-MM-DD
  photos: string[]
  description: string
  accessories: string[]
  modifications: string[]
  tires: string
  tankLiters: number
  isPrimary: boolean
}

export interface Trip {
  id: string
  authorId: string
  title: string
  description: string
  cover: string
  startDate: string // YYYY-MM-DD
  endDate?: string
  motorcycleId: string
  countries: string[]
  startPlace: string
  plannedDestination: string
  visibility: Visibility
  status: TripStatus
  tripType: TripType
  /** Optional demo timezone for the trip's default local time */
  timezone: string
}

export interface TripEntry {
  id: string
  tripId: string
  authorId: string
  title: string
  date: string // YYYY-MM-DD (local)
  time: string // HH:mm (local)
  timezone: string // IANA
  placeName: string
  country: string
  city: string
  lat: number
  lng: number
  description: string
  photos: string[]
  distanceKm: number // riding distance of that day/leg as recorded (never straight-line computed)
  odometerKm?: number
  temperatureC?: number
  weather: string
  mood: string
  tags: string[]
  rating?: number // 1-5
  type: EntryType
  drivingMinutes?: number
  fuelLiters?: number
  createdAt: string
}

export interface Place {
  id: string
  name: string
  category: PlaceCategory
  country: string
  city: string
  lat: number
  lng: number
  description: string
  photos: string[]
}

export interface ReviewFeatures {
  secureParking: boolean
  pavedAccess: boolean
  offroadAccess: boolean
  gearSpace: boolean
  roadQuality?: number // 1-5
  difficulty?: number // 1-5
  scenic?: number // 1-5
}

export interface Review {
  id: string
  placeId: string
  authorId: string
  tripEntryId?: string
  rating: number // 1-5
  title: string
  comment: string
  photos: string[]
  visitDate: string
  priceLevel: 1 | 2 | 3 | 4
  recommended: boolean
  bikerFriendly: boolean
  features: ReviewFeatures
  helpfulBy: string[] // userIds
  createdAt: string
}

export interface Post {
  id: string
  authorId: string
  tripId?: string
  entryId?: string
  text: string
  photos: string[]
  placeName: string
  country: string
  lat?: number
  lng?: number
  localDateTime: string // ISO local e.g. 2026-11-14T08:35
  timezone: string
  tripDay?: number
  distanceKm?: number
  tags: string[]
  createdAt: string
}

export type CommentTarget = 'post' | 'trip' | 'entry'

export interface Comment {
  id: string
  targetType: CommentTarget
  targetId: string
  authorId: string
  text: string
  parentId?: string
  createdAt: string
}

export type LikeTarget = 'post' | 'comment' | 'entry' | 'trip'

export interface Like {
  userId: string
  targetType: LikeTarget
  targetId: string
  createdAt: string
}

export interface Follow {
  followerId: string
  followeeId: string
  createdAt: string
}

export interface Save {
  userId: string
  postId: string
  createdAt: string
}

export type NotificationType = 'like' | 'comment' | 'follow' | 'mention' | 'reply' | 'trip'

export interface Notification {
  id: string
  userId: string // recipient
  type: NotificationType
  actorId: string
  targetType?: 'post' | 'trip' | 'entry' | 'user' | 'review'
  targetId?: string
  text: string
  createdAt: string
  read: boolean
}

export interface Message {
  id: string
  fromId: string
  toId: string
  text: string
  createdAt: string
  read: boolean
}

export interface Expense {
  id: string
  tripId: string
  authorId: string
  date: string
  category: ExpenseCategory
  amount: number
  currency: Currency
  description: string
}

export interface RouteFeature {
  type: 'Feature'
  properties: { tripId: string; name: string; approximate: boolean; day?: number }
  geometry: { type: 'LineString'; coordinates: [number, number][] } // [lng, lat]
}
export interface RouteCollection {
  type: 'FeatureCollection'
  features: RouteFeature[]
}

export const DATA_VERSION = 3 // v3: English seed content, demo user Sean Slater

export interface Dataset {
  version: number
  users: User[]
  motorcycles: Motorcycle[]
  trips: Trip[]
  tripEntries: TripEntry[]
  places: Place[]
  reviews: Review[]
  posts: Post[]
  comments: Comment[]
  likes: Like[]
  follows: Follow[]
  saves: Save[]
  notifications: Notification[]
  messages: Message[]
  expenses: Expense[]
  routes: RouteCollection
}
