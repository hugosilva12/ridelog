import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildFixture, makeEntry } from '@/test/fixtures'

vi.mock('@/repositories/gateway', () => ({
  gateway: { load: vi.fn(), save: vi.fn().mockResolvedValue(undefined), reset: vi.fn() },
}))

import { useDataStore } from './dataStore'

const s = () => useDataStore.getState()
const d = () => useDataStore.getState().data

beforeEach(() => {
  useDataStore.setState({ data: buildFixture(), ready: true, error: null })
})

describe('dataStore', () => {
  it('toggleLike alterna e cria notificação ao autor', () => {
    s().toggleLike('u2', 'post', 'p1')
    expect(d().likes).toHaveLength(1)
    expect(d().notifications).toHaveLength(1)
    expect(d().notifications[0]).toMatchObject({ userId: 'u1', type: 'like', actorId: 'u2' })
    s().toggleLike('u2', 'post', 'p1')
    expect(d().likes).toHaveLength(0)
  })
  it('não notifica gostos no próprio conteúdo', () => {
    s().toggleLike('u1', 'post', 'p1')
    expect(d().likes).toHaveLength(1)
    expect(d().notifications).toHaveLength(0)
  })
  it('toggleFollow alterna e notifica', () => {
    s().toggleFollow('u2', 'u1')
    expect(d().follows).toHaveLength(1)
    expect(d().notifications[0]).toMatchObject({ userId: 'u1', type: 'follow' })
    s().toggleFollow('u2', 'u1')
    expect(d().follows).toHaveLength(0)
  })
  it('addComment com resposta notifica autor do comentário', () => {
    s().addComment({ targetType: 'post', targetId: 'p1', authorId: 'u2', text: 'Linda!' })
    const parent = d().comments[0]
    expect(d().notifications[0].type).toBe('comment')
    s().addComment({ targetType: 'post', targetId: 'p1', authorId: 'u1', text: 'Obrigado', parentId: parent.id })
    expect(d().comments).toHaveLength(2)
    expect(d().comments[1].parentId).toBe(parent.id)
    expect(d().notifications[0]).toMatchObject({ userId: 'u2', type: 'reply' })
  })
  it('addEntry e deleteEntry (desliga posts)', () => {
    const id = s().addEntry({ ...makeEntry({ id: 'e9' }), id: 'e9', date: '2026-03-03' } as never)
    expect(id).toBe('e9')
    expect(d().tripEntries.some((e) => e.id === 'e9')).toBe(true)
    s().deleteEntry('e1')
    expect(d().tripEntries.some((e) => e.id === 'e1')).toBe(false)
    expect(d().posts[0].entryId).toBeUndefined()
  })
  it('deleteTrip em cascata', () => {
    s().deleteTrip('t1')
    expect(d().trips).toHaveLength(0)
    expect(d().tripEntries).toHaveLength(0)
    expect(d().expenses).toHaveLength(0)
    expect(d().routes.features).toHaveLength(0)
    expect(d().posts[0].tripId).toBeUndefined()
  })
  it('setPrimaryMotorcycle', () => {
    s().setPrimaryMotorcycle('u1', 'b2')
    expect(d().motorcycles.find((m) => m.id === 'b2')?.isPrimary).toBe(true)
    expect(d().motorcycles.find((m) => m.id === 'b1')?.isPrimary).toBe(false)
    expect(d().users.find((u) => u.id === 'u1')?.mainMotorcycleId).toBe('b2')
  })
  it('addExpense e deleteExpense', () => {
    s().addExpense({ tripId: 't1', authorId: 'u1', date: '2026-03-02', category: 'portagens', amount: 5, currency: 'EUR', description: 'A28' })
    expect(d().expenses).toHaveLength(2)
    const added = d().expenses[1]
    expect(added.id).toBeTruthy()
    s().deleteExpense(added.id)
    expect(d().expenses).toHaveLength(1)
  })
})
