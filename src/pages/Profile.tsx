import { motion } from 'framer-motion'
import { Bike, BookOpen, Camera, Map as MapIcon, MapPin, MessageCircle, Pencil, Route, Star, User as UserIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { FollowButton } from '@/components/feed/FollowButton'
import { FollowListModal } from '@/components/feed/FollowListModal'
import { PostCard } from '@/components/feed/PostCard'
import type { MapPoint } from '@/components/map/PointsMap'
import { EditProfileModal } from '@/components/profile/EditProfileModal'
import { ActivityList, BikeMiniCard, PhotoMosaic, ReviewRow, VisitedMap, type Activity } from '@/components/profile/ProfileTabs'
import { TripCard } from '@/components/trips/TripCard'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Stat, Tabs } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { Photo } from '@/components/ui/Photo'
import { useDb, useMe, usernameToUser } from '@/hooks/useDb'
import { t } from '@/i18n'
import { flagFor, fmtDate, fmtNum } from '@/lib/format'
import { followersOf, followingOf, userStats } from '@/services/queries'

const TABS = ['diario', 'viagens', 'mapa', 'garagem', 'avaliacoes', 'fotografias'] as const
type Tab = (typeof TABS)[number]

export default function Profile() {
  const { username } = useParams()
  const { data } = useDb()
  const me = useMe()
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const user = usernameToUser(data, username)
  const [editDismissed, setEditDismissed] = useState(false)
  const [follow, setFollow] = useState<'followers' | 'following' | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)

  const own = !!user && me?.id === user.id
  const tabParam = sp.get('tab') as Tab | null
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : 'diario'
  const editing = own && sp.get('edit') === '1' && !editDismissed

  const derived = useMemo(() => {
    if (!user) return null
    const trips = data.trips.filter((tr) => tr.authorId === user.id && (own || tr.visibility === 'public'))
    const tripIds = new Set(trips.map((tr) => tr.id))
    const entries = data.tripEntries.filter((e) => tripIds.has(e.tripId))
    const posts = data.posts.filter((p) => p.authorId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const reviews = data.reviews.filter((r) => r.authorId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const bikes = data.motorcycles.filter((m) => m.ownerId === user.id).sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
    const points: MapPoint[] = entries.map((e) => ({ id: e.id, lat: e.lat, lng: e.lng, title: e.title, subtitle: `${e.placeName}, ${e.country}`, photo: e.photos[0], href: `/entries/${e.id}`, rating: e.rating }))
    const photos = [
      ...entries.flatMap((e) => e.photos.map((src) => ({ src, alt: e.title }))),
      ...posts.flatMap((p) => p.photos.map((src) => ({ src, alt: p.placeName || t('profile.post') }))),
    ]
    const activity: Activity[] = [
      { id: 'join', at: user.joinedAt, label: t('profile.act.joined'), href: `/profile/${user.username}` },
      ...posts.map((p) => ({ id: p.id, at: p.createdAt, label: t('profile.act.post', { text: p.text.slice(0, 70) + (p.text.length > 70 ? '…' : '') }), href: '/feed' })),
      ...reviews.map((r) => ({ id: r.id, at: r.createdAt, label: t('profile.act.review', { place: data.places.find((pl) => pl.id === r.placeId)?.name ?? t('profile.act.aPlace'), rating: r.rating }), href: `/places/${r.placeId}` })),
    ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5)
    return { trips, posts, reviews, bikes, points, photos, activity }
  }, [data, user, own])

  if (!user || !derived) {
    return (
      <div className="px-4 py-20">
        <EmptyState icon={<UserIcon size={28} />} title={t('profile.notFound')} text={t('profile.notFoundText', { username: username ?? '' })} action={<ButtonLink to="/feed">{t('profile.backFeed')}</ButtonLink>} />
      </div>
    )
  }
  const stats = userStats(data, user.id)
  const { trips, posts, reviews, bikes, points, photos, activity } = derived
  const patch = (fn: (n: URLSearchParams) => void) => setSp((p) => { const n = new URLSearchParams(p); fn(n); return n }, { replace: true })
  const setTab = (v: Tab) => patch((n) => n.set('tab', v))
  const closeEdit = () => { setEditDismissed(true); patch((n) => n.delete('edit')) }

  return (
    <div className="pb-16">
      <div className="relative h-[280px] overflow-hidden bg-asphalt sm:h-[45vh] lg:h-[55vh]">
        <Photo src={user.cover} alt={t('profile.cover', { name: user.name })} eager className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-asphalt/80 via-asphalt/20 to-asphalt/30" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
        <div className="-mt-16 flex flex-wrap items-end justify-between gap-4 sm:-mt-24">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Photo src={user.avatar} alt={user.name} eager className="h-32 w-32 rounded-full shadow-lift ring-[6px] ring-paper sm:h-44 sm:w-44" />
          </motion.div>
          <div className="flex flex-wrap gap-2 pb-2">
            {own ? (
              <Button variant="dark" icon={<Pencil size={16} />} onClick={() => { setEditDismissed(false); patch((n) => n.set('edit', '1')) }}>{t('profile.edit')}</Button>
            ) : (
              <>
                <FollowButton userId={user.id} size="md" />
                {me && <Button variant="outline" icon={<MessageCircle size={16} />} onClick={() => nav(`/messages?with=${user.id}`)}>{t('profile.message')}</Button>}
              </>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h1 className="display-xl">{user.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-slate">
              <span className="font-semibold">@{user.username}</span>
              {user.onTrip && (
                <span className="inline-flex items-center gap-2 rounded-full bg-orange px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-white" /></span>
                  {t('profile.onTrip')}
                </span>
              )}
            </div>
            {user.bio && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-asphalt/85">{user.bio}</p>}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate">
              <span className="inline-flex items-center gap-1.5"><span aria-hidden>{flagFor(user.originCountry)}</span>{[user.originCity, user.originCountry].filter(Boolean).join(', ')}</span>
              {user.currentLocation && <span className="inline-flex items-center gap-1.5 font-medium text-asphalt"><MapPin size={15} className="text-orange" />{t('profile.nowIn', { place: `${user.currentLocation.name}, ${user.currentLocation.country}` })} <span aria-hidden>{flagFor(user.currentLocation.country)}</span></span>}
              <span>{t('profile.since', { date: fmtDate(user.joinedAt, 'MMM yyyy') })}</span>
            </div>
          </div>
          <div className="flex gap-8">
            <button onClick={() => setFollow('followers')} className="text-left transition hover:opacity-70"><Stat label={t('profile.followers')} value={fmtNum(followersOf(data, user.id))} /></button>
            <button onClick={() => setFollow('following')} className="text-left transition hover:opacity-70"><Stat label={t('profile.following')} value={fmtNum(followingOf(data, user.id))} /></button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 rounded-[2rem] bg-asphalt p-6 text-paper sm:grid-cols-3 sm:p-8 lg:grid-cols-6">
          <Stat dark label={t('profile.stat.km')} value={fmtNum(stats.km)} unit="km" />
          <Stat dark label={t('profile.stat.countries')} value={stats.countries} />
          <Stat dark label={t('profile.stat.days')} value={stats.days} />
          <Stat dark label={t('profile.stat.trips')} value={stats.trips} />
          <Stat dark label={t('profile.stat.places')} value={stats.places} />
          <Stat dark label={t('profile.stat.reviews')} value={stats.reviews} />
        </div>

        <Tabs className="mt-10" value={tab} onChange={setTab} tabs={[
          { id: 'diario', label: t('profile.tab.diary'), icon: <BookOpen size={18} /> },
          { id: 'viagens', label: t('profile.tab.trips'), icon: <Route size={18} /> },
          { id: 'mapa', label: t('profile.tab.map'), icon: <MapIcon size={18} /> },
          { id: 'garagem', label: t('profile.tab.garage'), icon: <Bike size={18} /> },
          { id: 'avaliacoes', label: t('profile.tab.reviews'), icon: <Star size={18} /> },
          { id: 'fotografias', label: t('profile.tab.photos'), icon: <Camera size={18} /> },
        ]} />

        <div className="mt-8">
          {tab === 'diario' && (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="space-y-6">
                {posts.length ? posts.map((p) => <PostCard key={p.id} post={p} />)
                  : <EmptyState icon={<BookOpen size={28} />} title={t('profile.noPosts')} text={own ? t('profile.noPostsOwn') : t('profile.noPostsOther')} />}
              </div>
              <aside className="space-y-8"><ActivityList items={activity} /></aside>
            </div>
          )}
          {tab === 'viagens' && (trips.length
            ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{trips.map((tr) => (
              <div key={tr.id} className="relative">
                <TripCard trip={tr} />
                {tr.visibility === 'private' && <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-asphalt/80 px-3 py-1 text-xs font-bold uppercase text-paper">{t('profile.private')}</span>}
              </div>))}</div>
            : <EmptyState icon={<Route size={28} />} title={t('profile.noTrips')} text={t('profile.noTripsText')} action={own ? <ButtonLink to="/trips/new">{t('profile.newTrip')}</ButtonLink> : undefined} />)}
          {tab === 'mapa' && <VisitedMap points={points} />}
          {tab === 'garagem' && (bikes.length
            ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{bikes.map((b) => <BikeMiniCard key={b.id} bike={b} />)}</div>
            : <EmptyState icon={<Bike size={28} />} title={t('profile.garageEmpty')} text={t('profile.garageEmptyText')} action={own ? <ButtonLink to="/garage">{t('profile.goGarage')}</ButtonLink> : undefined} />)}
          {tab === 'avaliacoes' && (reviews.length
            ? <div className="grid gap-4 lg:grid-cols-2">{reviews.map((r) => <ReviewRow key={r.id} review={r} data={data} />)}</div>
            : <EmptyState icon={<Star size={28} />} title={t('profile.noReviews')} text={t('profile.noReviewsText')} />)}
          {tab === 'fotografias' && <PhotoMosaic photos={photos} onOpen={setLightbox} />}
        </div>
      </div>

      {own && <EditProfileModal user={user} open={editing} onClose={closeEdit} />}
      <FollowListModal userId={user.id} mode={follow ?? 'followers'} open={follow !== null} onClose={() => setFollow(null)} />
      <Modal open={lightbox !== null} onClose={() => setLightbox(null)} title={t('profile.photo')} wide>
        {lightbox !== null && photos[lightbox] && (
          <div>
            <Photo src={photos[lightbox].src} alt={photos[lightbox].alt} eager className="aspect-[4/3] w-full rounded-3xl" />
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="font-semibold">{photos[lightbox].alt}</span>
              <span className="flex gap-2">
                <Button size="sm" variant="outline" disabled={lightbox === 0} onClick={() => setLightbox(lightbox - 1)}>{t('profile.prev')}</Button>
                <Button size="sm" variant="outline" disabled={lightbox >= photos.length - 1} onClick={() => setLightbox(lightbox + 1)}>{t('profile.next')}</Button>
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
