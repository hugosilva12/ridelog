import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildFixture } from '@/test/fixtures'

vi.mock('@/repositories/gateway', () => ({
  gateway: { load: vi.fn(), save: vi.fn().mockResolvedValue(undefined), reset: vi.fn() },
}))

import { useDataStore } from './dataStore'
import { DEMO_PASSWORD, DEMO_USER_ID, sha256, useAuthStore } from './authStore'

const auth = () => useAuthStore.getState()

beforeEach(() => {
  localStorage.clear()
  useAuthStore.setState({ userId: null })
  useDataStore.setState({ data: buildFixture(), ready: true })
})

describe('authStore', () => {
  it('sha256 é determinístico', async () => {
    expect(await sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  })
  it('login com password demo', async () => {
    expect(await auth().login('ANA@example.com', DEMO_PASSWORD)).toEqual({ ok: true })
    expect(auth().userId).toBe('u1')
    expect(localStorage.getItem('ridelog:session')).toBe('u1')
  })
  it('password errada e email desconhecido', async () => {
    expect((await auth().login('ana@example.com', 'errada')).ok).toBe(false)
    expect(auth().userId).toBeNull()
    expect((await auth().login('x@y.pt', 'x')).ok).toBe(false)
  })
  it('registo guarda hash e permite login', async () => {
    const r = await auth().register({ name: 'Nuno Silva', username: 'nuno', email: 'nuno@example.com', password: 'segredo123' })
    expect(r.ok).toBe(true)
    const creds = localStorage.getItem('ridelog:creds') ?? ''
    expect(creds).not.toContain('segredo123')
    expect(creds).toContain(await sha256('segredo123'))
    expect(useDataStore.getState().data.users.some((u) => u.username === 'nuno')).toBe(true)
    auth().logout()
    expect((await auth().login('nuno@example.com', 'segredo123')).ok).toBe(true)
    auth().logout()
    expect((await auth().login('nuno@example.com', DEMO_PASSWORD)).ok).toBe(false)
  })
  it('registo rejeita email e username duplicados', async () => {
    expect((await auth().register({ name: 'A', username: 'novo', email: 'ana@example.com', password: 'x' })).ok).toBe(false)
    expect((await auth().register({ name: 'A', username: 'ANA', email: 'n@example.com', password: 'x' })).ok).toBe(false)
  })
  it('loginDemo e logout limpam sessão', () => {
    auth().loginDemo()
    expect(auth().userId).toBe(DEMO_USER_ID)
    expect(localStorage.getItem('ridelog:session')).toBe(DEMO_USER_ID)
    auth().logout()
    expect(auth().userId).toBeNull()
    expect(localStorage.getItem('ridelog:session')).toBeNull()
  })
})
