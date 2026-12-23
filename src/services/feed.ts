import type { Dataset, Post } from '@/types'

export type FeedFilter = 'para-ti' | 'a-seguir' | 'recentes' | 'populares'

export const popularity = (d: Dataset, postId: string) =>
  d.likes.filter((l) => l.targetType === 'post' && l.targetId === postId).length +
  d.comments.filter((c) => c.targetType === 'post' && c.targetId === postId).length

const time = (p: Post) => Date.parse(p.createdAt) || Date.parse(p.localDateTime) || 0
const byRecent = (a: Post, b: Post) => time(b) - time(a) || b.localDateTime.localeCompare(a.localDateTime)

/** Pure filtering/sorting of the feed. `now` injectable for tests. */
export function feedPosts(d: Dataset, meId: string | undefined, filter: FeedFilter, now = Date.now()): Post[] {
  const following = new Set(d.follows.filter((f) => f.followerId === meId).map((f) => f.followeeId))
  const posts = [...d.posts]
  switch (filter) {
    case 'recentes':
      return posts.sort(byRecent)
    case 'a-seguir':
      return posts.filter((p) => p.authorId === meId || following.has(p.authorId)).sort(byRecent)
    case 'populares':
      return posts.sort((a, b) => popularity(d, b.id) - popularity(d, a.id) || byRecent(a, b))
    default: {
      const score = (p: Post) => {
        const ageDays = Math.max(0, (now - time(p)) / 86_400_000)
        const rel = p.authorId === meId ? 30 : following.has(p.authorId) ? 50 : 0
        return rel + popularity(d, p.id) * 3 + 40 / (1 + ageDays)
      }
      return posts.sort((a, b) => score(b) - score(a) || byRecent(a, b))
    }
  }
}

export function trendingTags(d: Dataset, n = 8): { tag: string; count: number }[] {
  const m = new Map<string, number>()
  d.posts.forEach((p) => p.tags.forEach((t) => m.set(t.toLowerCase(), (m.get(t.toLowerCase()) ?? 0) + 1)))
  return [...m].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag)).slice(0, n)
}

export const parseTags = (s: string) => [...new Set(s.split(',').map((t) => t.trim().replace(/^#/, '').toLowerCase()).filter(Boolean))]

export interface Conversation { otherId: string; lastAt: string; lastText: string; unread: number; lastFromMe: boolean }
export function conversationsOf(d: Dataset, meId: string): Conversation[] {
  const m = new Map<string, Conversation>()
  const msgs = d.messages.filter((x) => x.fromId === meId || x.toId === meId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  for (const x of msgs) {
    const other = x.fromId === meId ? x.toId : x.fromId
    const c = m.get(other) ?? { otherId: other, lastAt: '', lastText: '', unread: 0, lastFromMe: false }
    c.lastAt = x.createdAt; c.lastText = x.text; c.lastFromMe = x.fromId === meId
    if (x.toId === meId && !x.read) c.unread++
    m.set(other, c)
  }
  return [...m.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt))
}

export type NotifGroup = 'Hoje' | 'Esta semana' | 'Antes'
export function groupBucket(iso: string, now = Date.now()): NotifGroup {
  const age = now - Date.parse(iso)
  return age < 86_400_000 ? 'Hoje' : age < 7 * 86_400_000 ? 'Esta semana' : 'Antes'
}
