import { useMemo } from 'react'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import type { Dataset } from '@/types'

const byId = <T extends { id: string }>(a: T[]) => new Map(a.map((x) => [x.id, x]))

/** Dataset plus memoised id indexes. Single entry point for read access from components. */
export function useDb() {
  const data = useDataStore((s) => s.data)
  const idx = useMemo(
    () => ({ users: byId(data.users), bikes: byId(data.motorcycles), trips: byId(data.trips), places: byId(data.places), posts: byId(data.posts), entries: byId(data.tripEntries) }),
    [data],
  )
  return { data, ...idx }
}
export type Db = ReturnType<typeof useDb>

export function useMe() {
  const id = useAuthStore((s) => s.userId)
  const users = useDataStore((s) => s.data.users)
  return useMemo(() => users.find((u) => u.id === id) ?? null, [users, id])
}

export const usernameToUser = (d: Dataset, username?: string) => d.users.find((u) => u.username.toLowerCase() === username?.toLowerCase())
