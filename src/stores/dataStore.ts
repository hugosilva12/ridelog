import { create } from 'zustand'
import { gateway } from '@/repositories/gateway'
import { nowISO, uid } from '@/lib/format'
import type {
  Comment, CommentTarget, Dataset, Expense, LikeTarget, Message, Motorcycle, Notification, Place, Post, Review, Trip, TripEntry, User,
} from '@/types'

type Draft<T extends { id: string }> = Omit<T, 'id'> & { id?: string }

interface DataState {
  ready: boolean
  error: string | null
  data: Dataset
  init: () => Promise<void>
  replaceDataset: (d: Dataset) => Promise<void>
  resetDemo: () => Promise<void>

  addUser: (u: User) => void
  updateUser: (id: string, patch: Partial<User>) => void

  addTrip: (t: Draft<Trip>) => string
  updateTrip: (id: string, patch: Partial<Trip>) => void
  deleteTrip: (id: string) => void

  addEntry: (e: Omit<Draft<TripEntry>, 'createdAt'>) => string
  updateEntry: (id: string, patch: Partial<TripEntry>) => void
  deleteEntry: (id: string) => void

  addPost: (p: Omit<Draft<Post>, 'createdAt'>) => string
  updatePost: (id: string, patch: Partial<Post>) => void
  deletePost: (id: string) => void

  addComment: (c: { targetType: CommentTarget; targetId: string; authorId: string; text: string; parentId?: string }) => void
  deleteComment: (id: string) => void
  toggleLike: (userId: string, targetType: LikeTarget, targetId: string) => void
  toggleFollow: (followerId: string, followeeId: string) => void
  toggleSave: (userId: string, postId: string) => void

  addPlace: (p: Draft<Place>) => string
  addReview: (r: Omit<Draft<Review>, 'createdAt' | 'helpfulBy'>) => string
  updateReview: (id: string, patch: Partial<Review>) => void
  deleteReview: (id: string) => void
  toggleHelpful: (reviewId: string, userId: string) => void

  addMotorcycle: (m: Draft<Motorcycle>) => string
  updateMotorcycle: (id: string, patch: Partial<Motorcycle>) => void
  deleteMotorcycle: (id: string) => void
  setPrimaryMotorcycle: (ownerId: string, id: string) => void

  addExpense: (x: Draft<Expense>) => void
  deleteExpense: (id: string) => void

  markNotificationRead: (id: string) => void
  markAllNotificationsRead: (userId: string) => void
  sendMessage: (fromId: string, toId: string, text: string) => void
  markConversationRead: (userId: string, otherId: string) => void
  /** Simulates community reactions to something the user just published. */
  simulateReactions: (userId: string, target: { type: 'post' | 'trip'; id: string }) => void
}

const empty: Dataset = {
  version: 1, users: [], motorcycles: [], trips: [], tripEntries: [], places: [], reviews: [], posts: [], comments: [],
  likes: [], follows: [], saves: [], notifications: [], messages: [], expenses: [], routes: { type: 'FeatureCollection', features: [] },
}

let saveTimer: ReturnType<typeof setTimeout> | undefined
function persist(d: Dataset) {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    gateway.save(d).catch(() => useDataStore.setState({ error: 'Não foi possível guardar as alterações (armazenamento cheio?).' }))
  }, 150)
}

const notif = (n: Omit<Notification, 'id' | 'createdAt' | 'read'>): Notification => ({ ...n, id: uid('n'), createdAt: nowISO(), read: false })

export const useDataStore = create<DataState>((set, get) => {
  /** Apply a pure update to the dataset and schedule persistence. */
  const mutate = (fn: (d: Dataset) => Dataset) => {
    const next = fn(get().data)
    set({ data: next })
    persist(next)
  }
  const authorOf = (d: Dataset, t: LikeTarget | CommentTarget, id: string): string | undefined => {
    if (t === 'post') return d.posts.find((x) => x.id === id)?.authorId
    if (t === 'trip') return d.trips.find((x) => x.id === id)?.authorId
    if (t === 'entry') return d.tripEntries.find((x) => x.id === id)?.authorId
    return d.comments.find((x) => x.id === id)?.authorId
  }

  return {
    ready: false,
    error: null,
    data: empty,

    init: async () => {
      if (get().ready) return
      try {
        set({ data: await gateway.load(), ready: true })
      } catch (e) {
        set({ error: e instanceof Error ? e.message : 'Erro a carregar dados', ready: true })
      }
    },
    replaceDataset: async (d) => {
      await gateway.save(d)
      set({ data: d })
    },
    resetDemo: async () => set({ data: await gateway.reset() }),

    addUser: (u) => mutate((d) => ({ ...d, users: [...d.users, u] })),
    updateUser: (id, patch) => mutate((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) })),

    addTrip: (t) => {
      const id = t.id ?? uid('trip')
      mutate((d) => ({ ...d, trips: [...d.trips, { ...t, id }] }))
      return id
    },
    updateTrip: (id, patch) => mutate((d) => ({ ...d, trips: d.trips.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
    deleteTrip: (id) =>
      mutate((d) => ({
        ...d,
        trips: d.trips.filter((t) => t.id !== id),
        tripEntries: d.tripEntries.filter((e) => e.tripId !== id),
        expenses: d.expenses.filter((x) => x.tripId !== id),
        routes: { ...d.routes, features: d.routes.features.filter((f) => f.properties.tripId !== id) },
        posts: d.posts.map((p) => (p.tripId === id ? { ...p, tripId: undefined, entryId: undefined } : p)),
      })),

    addEntry: (e) => {
      const id = e.id ?? uid('entry')
      mutate((d) => ({ ...d, tripEntries: [...d.tripEntries, { ...e, id, createdAt: nowISO() }] }))
      return id
    },
    updateEntry: (id, patch) => mutate((d) => ({ ...d, tripEntries: d.tripEntries.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
    deleteEntry: (id) =>
      mutate((d) => ({
        ...d,
        tripEntries: d.tripEntries.filter((e) => e.id !== id),
        posts: d.posts.map((p) => (p.entryId === id ? { ...p, entryId: undefined } : p)),
        reviews: d.reviews.map((r) => (r.tripEntryId === id ? { ...r, tripEntryId: undefined } : r)),
      })),

    addPost: (p) => {
      const id = p.id ?? uid('post')
      mutate((d) => ({ ...d, posts: [{ ...p, id, createdAt: nowISO() }, ...d.posts] }))
      return id
    },
    updatePost: (id, patch) => mutate((d) => ({ ...d, posts: d.posts.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
    deletePost: (id) =>
      mutate((d) => ({
        ...d,
        posts: d.posts.filter((p) => p.id !== id),
        comments: d.comments.filter((c) => !(c.targetType === 'post' && c.targetId === id)),
        likes: d.likes.filter((l) => !(l.targetType === 'post' && l.targetId === id)),
        saves: d.saves.filter((s) => s.postId !== id),
      })),

    addComment: (c) =>
      mutate((d) => {
        const comment: Comment = { ...c, id: uid('c'), createdAt: nowISO() }
        const owner = authorOf(d, c.targetType, c.targetId)
        const parentAuthor = c.parentId ? d.comments.find((x) => x.id === c.parentId)?.authorId : undefined
        const notes: Notification[] = []
        if (parentAuthor && parentAuthor !== c.authorId)
          notes.push(notif({ userId: parentAuthor, type: 'reply', actorId: c.authorId, targetType: c.targetType, targetId: c.targetId, text: 'respondeu ao teu comentário.' }))
        if (owner && owner !== c.authorId && owner !== parentAuthor)
          notes.push(notif({ userId: owner, type: 'comment', actorId: c.authorId, targetType: c.targetType, targetId: c.targetId, text: 'comentou a tua publicação.' }))
        return { ...d, comments: [...d.comments, comment], notifications: [...notes, ...d.notifications] }
      }),
    deleteComment: (id) =>
      mutate((d) => {
        const gone = new Set([id, ...d.comments.filter((c) => c.parentId === id).map((c) => c.id)])
        return { ...d, comments: d.comments.filter((c) => !gone.has(c.id)), likes: d.likes.filter((l) => !(l.targetType === 'comment' && gone.has(l.targetId))) }
      }),
    toggleLike: (userId, targetType, targetId) =>
      mutate((d) => {
        const has = d.likes.some((l) => l.userId === userId && l.targetType === targetType && l.targetId === targetId)
        if (has) return { ...d, likes: d.likes.filter((l) => !(l.userId === userId && l.targetType === targetType && l.targetId === targetId)) }
        const owner = authorOf(d, targetType, targetId)
        const notes = owner && owner !== userId ? [notif({ userId: owner, type: 'like', actorId: userId, targetType: targetType === 'comment' ? 'post' : targetType, targetId, text: 'gostou da tua publicação.' })] : []
        return { ...d, likes: [...d.likes, { userId, targetType, targetId, createdAt: nowISO() }], notifications: [...notes, ...d.notifications] }
      }),
    toggleFollow: (followerId, followeeId) =>
      mutate((d) => {
        const has = d.follows.some((f) => f.followerId === followerId && f.followeeId === followeeId)
        if (has) return { ...d, follows: d.follows.filter((f) => !(f.followerId === followerId && f.followeeId === followeeId)) }
        return {
          ...d,
          follows: [...d.follows, { followerId, followeeId, createdAt: nowISO() }],
          notifications: [notif({ userId: followeeId, type: 'follow', actorId: followerId, targetType: 'user', targetId: followerId, text: 'começou a seguir-te.' }), ...d.notifications],
        }
      }),
    toggleSave: (userId, postId) =>
      mutate((d) => {
        const has = d.saves.some((s) => s.userId === userId && s.postId === postId)
        return { ...d, saves: has ? d.saves.filter((s) => !(s.userId === userId && s.postId === postId)) : [...d.saves, { userId, postId, createdAt: nowISO() }] }
      }),

    addPlace: (p) => {
      const id = p.id ?? uid('place')
      mutate((d) => ({ ...d, places: [...d.places, { ...p, id }] }))
      return id
    },
    addReview: (r) => {
      const id = r.id ?? uid('rev')
      mutate((d) => ({ ...d, reviews: [{ ...r, id, helpfulBy: [], createdAt: nowISO() }, ...d.reviews] }))
      return id
    },
    updateReview: (id, patch) => mutate((d) => ({ ...d, reviews: d.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
    deleteReview: (id) => mutate((d) => ({ ...d, reviews: d.reviews.filter((r) => r.id !== id) })),
    toggleHelpful: (reviewId, userId) =>
      mutate((d) => ({
        ...d,
        reviews: d.reviews.map((r) =>
          r.id === reviewId ? { ...r, helpfulBy: r.helpfulBy.includes(userId) ? r.helpfulBy.filter((x) => x !== userId) : [...r.helpfulBy, userId] } : r,
        ),
      })),

    addMotorcycle: (m) => {
      const id = m.id ?? uid('bike')
      mutate((d) => {
        const owned = d.motorcycles.filter((x) => x.ownerId === m.ownerId)
        const primary = m.isPrimary || owned.length === 0
        return {
          ...d,
          motorcycles: [...d.motorcycles.map((x) => (primary && x.ownerId === m.ownerId ? { ...x, isPrimary: false } : x)), { ...m, id, isPrimary: primary }],
          users: primary ? d.users.map((u) => (u.id === m.ownerId ? { ...u, mainMotorcycleId: id } : u)) : d.users,
        }
      })
      return id
    },
    updateMotorcycle: (id, patch) => mutate((d) => ({ ...d, motorcycles: d.motorcycles.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
    deleteMotorcycle: (id) =>
      mutate((d) => {
        const bike = d.motorcycles.find((m) => m.id === id)
        const rest = d.motorcycles.filter((m) => m.id !== id)
        if (!bike) return d
        const fallback = bike.isPrimary ? rest.find((m) => m.ownerId === bike.ownerId) : undefined
        return {
          ...d,
          motorcycles: rest.map((m) => (fallback && m.id === fallback.id ? { ...m, isPrimary: true } : m)),
          users: d.users.map((u) => (u.id === bike.ownerId && u.mainMotorcycleId === id ? { ...u, mainMotorcycleId: fallback?.id } : u)),
        }
      }),
    setPrimaryMotorcycle: (ownerId, id) =>
      mutate((d) => ({
        ...d,
        motorcycles: d.motorcycles.map((m) => (m.ownerId === ownerId ? { ...m, isPrimary: m.id === id } : m)),
        users: d.users.map((u) => (u.id === ownerId ? { ...u, mainMotorcycleId: id } : u)),
      })),

    addExpense: (x) => mutate((d) => ({ ...d, expenses: [...d.expenses, { ...x, id: x.id ?? uid('exp') }] })),
    deleteExpense: (id) => mutate((d) => ({ ...d, expenses: d.expenses.filter((x) => x.id !== id) })),

    markNotificationRead: (id) => mutate((d) => ({ ...d, notifications: d.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllNotificationsRead: (userId) => mutate((d) => ({ ...d, notifications: d.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)) })),
    sendMessage: (fromId, toId, text) => {
      const msg = (from: string, to: string, t: string): Message => ({ id: uid('m'), fromId: from, toId: to, text: t, createdAt: nowISO(), read: from === fromId })
      mutate((d) => ({ ...d, messages: [...d.messages, msg(fromId, toId, text)] }))
      const replies = ['Boa! Conta-me mais disso 🏍️', 'Sem dúvida. Mantém-me a par da viagem!', 'Ahah, adorei. Cuidado nas curvas!', 'Combinado. Boa estrada!']
      setTimeout(() => {
        mutate((d) => ({
          ...d,
          messages: [...d.messages, { id: uid('m'), fromId: toId, toId: fromId, text: replies[Math.floor(Math.random() * replies.length)], createdAt: nowISO(), read: false }],
        }))
      }, 2500)
    },
    markConversationRead: (userId, otherId) =>
      mutate((d) => ({ ...d, messages: d.messages.map((m) => (m.toId === userId && m.fromId === otherId ? { ...m, read: true } : m)) })),

    simulateReactions: (userId, target) => {
      const others = get().data.users.filter((u) => u.id !== userId)
      const picks = [...others].sort(() => Math.random() - 0.5).slice(0, 2)
      picks.forEach((u, i) =>
        setTimeout(() => {
          mutate((d) => ({
            ...d,
            likes: target.type === 'post' ? [...d.likes, { userId: u.id, targetType: 'post', targetId: target.id, createdAt: nowISO() }] : d.likes,
            notifications: [notif({ userId, type: i === 0 ? 'like' : 'comment', actorId: u.id, targetType: target.type, targetId: target.id, text: i === 0 ? 'gostou da tua publicação.' : 'comentou: “Que estrada! 🔥”' }), ...d.notifications],
          }))
        }, 4000 + i * 5000),
      )
    },
  }
})
