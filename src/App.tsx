import { lazy, Suspense, useEffect } from 'react'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { GuestOnly, Protected } from '@/components/layout/Guards'
import { ConfirmHost, Toasts } from '@/components/ui/Feedback'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { useDataStore } from '@/stores/dataStore'
import { useLang } from '@/i18n'

const p = {
  Landing: lazy(() => import('@/pages/Landing')),
  Login: lazy(() => import('@/pages/Login')),
  Register: lazy(() => import('@/pages/Register')),
  Feed: lazy(() => import('@/pages/Feed')),
  Explore: lazy(() => import('@/pages/Explore')),
  MapPage: lazy(() => import('@/pages/MapPage')),
  Profile: lazy(() => import('@/pages/Profile')),
  Garage: lazy(() => import('@/pages/Garage')),
  MotorcycleDetail: lazy(() => import('@/pages/MotorcycleDetail')),
  Trips: lazy(() => import('@/pages/Trips')),
  TripForm: lazy(() => import('@/pages/TripForm')),
  TripDetail: lazy(() => import('@/pages/TripDetail')),
  TripMapPage: lazy(() => import('@/pages/TripMapPage')),
  EntryForm: lazy(() => import('@/pages/EntryForm')),
  EntryDetail: lazy(() => import('@/pages/EntryDetail')),
  PlaceDetail: lazy(() => import('@/pages/PlaceDetail')),
  Reviews: lazy(() => import('@/pages/Reviews')),
  Saved: lazy(() => import('@/pages/Saved')),
  Notifications: lazy(() => import('@/pages/Notifications')),
  Messages: lazy(() => import('@/pages/Messages')),
  Statistics: lazy(() => import('@/pages/Statistics')),
  Settings: lazy(() => import('@/pages/Settings')),
  NotFound: lazy(() => import('@/pages/NotFound')),
}

function Root() {
  const init = useDataStore((s) => s.init)
  const error = useDataStore((s) => s.error)
  const lang = useLang()
  useEffect(() => { void init() }, [init])
  return (
    <div key={lang}>
      {error && <div role="alert" className="fixed inset-x-0 top-0 z-[5000] bg-red-600 px-4 py-2 text-center text-sm text-white">{error}</div>}
      <Suspense fallback={<PageSkeleton />}><Outlet /></Suspense>
      <Toasts />
      <ConfirmHost />
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: '/', element: <p.Landing /> },
      { element: <GuestOnly />, children: [{ path: '/login', element: <p.Login /> }, { path: '/register', element: <p.Register /> }] },
      {
        element: <Protected />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/feed', element: <p.Feed /> },
              { path: '/explore', element: <p.Explore /> },
              { path: '/map', element: <p.MapPage /> },
              { path: '/profile/:username', element: <p.Profile /> },
              { path: '/garage', element: <p.Garage /> },
              { path: '/motorcycles/:id', element: <p.MotorcycleDetail /> },
              { path: '/trips', element: <p.Trips /> },
              { path: '/trips/new', element: <p.TripForm /> },
              { path: '/trips/:id', element: <p.TripDetail /> },
              { path: '/trips/:id/edit', element: <p.TripForm /> },
              { path: '/trips/:id/map', element: <p.TripMapPage /> },
              { path: '/trips/:id/entries/new', element: <p.EntryForm /> },
              { path: '/entries/:id', element: <p.EntryDetail /> },
              { path: '/entries/:id/edit', element: <p.EntryForm /> },
              { path: '/places/:id', element: <p.PlaceDetail /> },
              { path: '/reviews', element: <p.Reviews /> },
              { path: '/saved', element: <p.Saved /> },
              { path: '/notifications', element: <p.Notifications /> },
              { path: '/messages', element: <p.Messages /> },
              { path: '/statistics', element: <p.Statistics /> },
              { path: '/settings', element: <p.Settings /> },
            ],
          },
        ],
      },
      { path: '*', element: <p.NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
