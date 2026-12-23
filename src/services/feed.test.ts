import { describe, expect, it } from 'vitest'
import type { Dataset, Post } from '@/types'
import { conversationsOf, feedPosts, groupBucket, parseTags } from './feed'

const post = (id: string, authorId: string, createdAt: string): Post => ({ id, authorId, text: '', photos: [], placeName: '', country: '', localDateTime: createdAt, timezone: 'UTC', tags: [], createdAt })
const base = {
  posts: [post('a', 'u2', '2026-01-01T00:00:00Z'), post('b', 'u3', '2026-01-02T00:00:00Z'), post('c', 'u1', '2026-01-03T00:00:00Z')],
  follows: [{ followerId: 'u1', followeeId: 'u2', createdAt: '' }],
  likes: [{ userId: 'u1', targetType: 'post', targetId: 'b', createdAt: '' }, { userId: 'u2', targetType: 'post', targetId: 'b', createdAt: '' }],
  comments: [], messages: [],
} as unknown as Dataset

describe('feed', () => {
  it('recentes', () => expect(feedPosts(base, 'u1', 'recentes').map((p) => p.id)).toEqual(['c', 'b', 'a']))
  it('a seguir inclui próprio', () => expect(feedPosts(base, 'u1', 'a-seguir').map((p) => p.id)).toEqual(['c', 'a']))
  it('populares', () => expect(feedPosts(base, 'u1', 'populares')[0]!.id).toBe('b'))
  it('para ti', () => expect(feedPosts(base, 'u1', 'para-ti', Date.parse('2026-01-04')).length).toBe(3))
  it('tags', () => expect(parseTags('Tailândia, #loop,loop,')).toEqual(['tailândia', 'loop']))
  it('buckets', () => expect(groupBucket('2026-01-01T00:00:00Z', Date.parse('2026-01-01T05:00:00Z'))).toBe('Hoje'))
  it('conversas', () => {
    const d = { ...base, messages: [{ id: '1', fromId: 'u2', toId: 'u1', text: 'oi', createdAt: '2026-01-01', read: false }] } as unknown as Dataset
    expect(conversationsOf(d, 'u1')[0]).toMatchObject({ otherId: 'u2', unread: 1 })
  })
})
