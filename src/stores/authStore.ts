import { t } from '@/i18n'
import { create } from 'zustand'
import { uid } from '@/lib/format'
import { DEFAULT_COVER } from '@/lib/photos'
import { useDataStore } from './dataStore'

const SESSION_KEY = 'ridelog:session'
const CREDS_KEY = 'ridelog:creds'
export const DEMO_USER_ID = 'u-sean'
/** Mock only: seeded accounts accept this password. Real accounts keep a SHA-256 hash, never plain text. */
export const DEMO_PASSWORD = 'ridelog123'

type Creds = Record<string, string>
const readCreds = (): Creds => {
  try { return JSON.parse(localStorage.getItem(CREDS_KEY) ?? '{}') } catch { return {} }
}

export async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const initialsAvatar = (name: string) => {
  const ini = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='#FF632E'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-weight='700' font-size='84' fill='#F7F6F2'>${ini}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

interface AuthState {
  userId: string | null
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  register: (v: { name: string; username: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string }>
  loginWithGoogle: () => Promise<void>
  loginDemo: () => void
  requestPasswordReset: (email: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => {
  const start = (id: string) => {
    localStorage.setItem(SESSION_KEY, id)
    set({ userId: id })
  }
  return {
    userId: localStorage.getItem(SESSION_KEY),

    login: async (email, password) => {
      const user = useDataStore.getState().data.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      if (!user) return { ok: false, error: t('auth.errNoAccount') }
      const stored = readCreds()[user.email.toLowerCase()]
      const ok = stored ? stored === (await sha256(password)) : password === DEMO_PASSWORD
      if (!ok) return { ok: false, error: t('auth.errWrongPw') }
      start(user.id)
      return { ok: true }
    },

    register: async ({ name, username, email, password }) => {
      const { data, addUser } = useDataStore.getState()
      if (data.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, error: t('auth.errEmailTaken') }
      if (data.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) return { ok: false, error: t('auth.errUserTaken') }
      const id = uid('u')
      addUser({
        id, username, name, email, avatar: initialsAvatar(name), cover: DEFAULT_COVER, bio: 'New on the road. Writing the first chapter.',
        originCountry: 'Portugal', originCity: '', onTrip: false, joinedAt: new Date().toISOString(),
      })
      localStorage.setItem(CREDS_KEY, JSON.stringify({ ...readCreds(), [email.toLowerCase()]: await sha256(password) }))
      start(id)
      return { ok: true }
    },

    loginWithGoogle: async () => {
      await new Promise((r) => setTimeout(r, 700)) // simulated OAuth popup
      const { data, addUser } = useDataStore.getState()
      const email = 'google.rider@example.com'
      const existing = data.users.find((u) => u.email === email)
      if (existing) return start(existing.id)
      const id = uid('u')
      addUser({
        id, username: 'googlerider', name: 'Google Rider', email, avatar: initialsAvatar('Google Rider'), cover: DEFAULT_COVER,
        bio: 'Account created via Google (simulated).', originCountry: 'Portugal', originCity: 'Lisbon', onTrip: false, joinedAt: new Date().toISOString(),
      })
      start(id)
    },

    loginDemo: () => start(DEMO_USER_ID),
    requestPasswordReset: async () => { await new Promise((r) => setTimeout(r, 600)) },
    logout: () => {
      localStorage.removeItem(SESSION_KEY)
      set({ userId: null })
    },
  }
})
