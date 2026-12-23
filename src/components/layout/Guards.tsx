import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { useMe } from '@/hooks/useDb'
import { useAuthStore } from '@/stores/authStore'
import { useDataStore } from '@/stores/dataStore'

export function Protected() {
  const ready = useDataStore((s) => s.ready)
  const userId = useAuthStore((s) => s.userId)
  const me = useMe()
  const loc = useLocation()
  if (!ready) return <PageSkeleton />
  if (!userId || !me) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  return <Outlet />
}

export function GuestOnly() {
  const userId = useAuthStore((s) => s.userId)
  const me = useMe()
  return userId && me ? <Navigate to="/feed" replace /> : <Outlet />
}
