import { motion } from 'framer-motion'
import { BarChart3, Bike, Calendar, Heart, Image as ImageIcon, Lock, Map as MapIcon, Maximize2, Pencil, PlayCircle, Plus, Route } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CommentThread } from '@/components/feed/CommentThread'
import { FollowButton } from '@/components/feed/FollowButton'
import { placeForEntry } from '@/components/entries/constants'
import { TripMap } from '@/components/map/TripMap'
import { EntryCard } from '@/components/trips/EntryCard'
import { TripCharts } from '@/components/trips/TripCharts'
import { TripGallery } from '@/components/trips/TripGallery'
import { StatusBadge } from '@/components/trips/TripCard'
import { Timeline } from '@/components/trips/Timeline'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Chip, Tabs } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { flagFor, fmtDate, fmtKm, fmtNum } from '@/lib/format'
import { TRIP_TYPE_LABEL } from '@/lib/labels'
import { commentsOf, entriesOf, likesOf } from '@/services/queries'
import { computeTripStats } from '@/services/stats'
import { useDataStore } from '@/stores/dataStore'

type View = 'timeline' | 'map' | 'gallery' | 'stats'

export default function TripDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { data, trips, users, bikes } = useDb()
  const me = useMe()
  const toggleLike = useDataStore((s) => s.toggleLike)
  const [view, setView] = useState<View>('timeline')
  const trip = id ? trips.get(id) : undefined
  const entries = useMemo(() => (trip ? entriesOf(data, trip.id) : []), [data, trip])
  const stats = useMemo(() => (trip ? computeTripStats(trip, entries, []) : null), [trip, entries])

  if (!trip || !stats) return <div className="p-8"><EmptyState icon={<Route size={28} />} title={t('trips.notFoundTitle')} text={t('trips.notFoundText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>
  const isOwner = me?.id === trip.authorId
  if (trip.visibility === 'private' && !isOwner)
    return <div className="p-8"><EmptyState icon={<Lock size={28} />} title={t('trips.privateTitle')} text={t('trips.privateText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>

  const author = users.get(trip.authorId)
  const bike = bikes.get(trip.motorcycleId)
  const likes = likesOf(data, 'trip', trip.id)
  const liked = !!me && likes.some((l) => l.userId === me.id)
  const commentCount = commentsOf(data, 'trip', trip.id).length
  const entryIds = new Set(entries.map((e) => e.id))
  const reviews = data.reviews.filter((r) => r.tripEntryId && entryIds.has(r.tripEntryId))
  const visited = [...new Map(entries.map((e) => [`${e.placeName}|${e.city}`, e])).values()]
  const hasRoute = data.routes.features.some((f) => f.properties.tripId === trip.id && !f.properties.approximate)
  const dates = `${fmtDate(trip.startDate, 'd MMM yyyy')}${trip.endDate ? ` — ${fmtDate(trip.endDate, 'd MMM yyyy')}` : ''}`

  const big: { label: string; value: string }[] = [
    { label: t('trips.statDistance'), value: fmtKm(stats.totalKm) },
    { label: t('trips.statDays'), value: fmtNum(stats.days) },
    { label: t('trips.statPlaces'), value: fmtNum(stats.places) },
    { label: t('trips.statCountries'), value: fmtNum(stats.countries) },
    { label: t('trips.statAvgDaily'), value: fmtKm(stats.avgKmPerDay) },
  ]

  return (
    <div>
      {/* Hero */}
      <header className="relative isolate flex min-h-[78dvh] items-end overflow-hidden bg-asphalt text-paper lg:min-h-[85dvh]">
        <Photo src={trip.cover} alt={trip.title} eager className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-asphalt via-asphalt/40 to-asphalt/20" />
        <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-24 sm:px-8 sm:pb-14">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={trip.status} />
              <Chip className="bg-white/15 text-paper">{TRIP_TYPE_LABEL[trip.tripType]}</Chip>
              {trip.visibility === 'private' && <Chip className="bg-white/15 text-paper"><Lock size={13} />{t('trips.private')}</Chip>}
            </div>
            <h1 className="display-xl mt-4 break-words">{trip.title}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-sand">
              {author && (
                <Link to={`/profile/${author.username}`} className="inline-flex items-center gap-2 font-semibold text-paper hover:underline">
                  <Avatar src={author.avatar} name={author.name} size="sm" />{author.name}
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5"><Calendar size={15} />{dates}</span>
              {bike && <Link to={`/motorcycles/${bike.id}`} className="inline-flex items-center gap-1.5 hover:underline"><Bike size={15} />{bike.nickname ? `${bike.nickname} · ` : ''}{bike.brand} {bike.model}</Link>}
              {trip.countries.length > 0 && <span>{trip.countries.map((c) => `${flagFor(c)} ${c}`).join('  ')}</span>}
            </div>
          </motion.div>
        </div>
      </header>

      {/* Stats strip */}
      <div className="bg-asphalt text-paper">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:grid-cols-3 sm:px-8 lg:grid-cols-5">
          {big.map((b) => (
            <div key={b.label}>
              <div className="font-display text-5xl font-bold leading-none sm:text-6xl">{b.value}</div>
              <div className="mt-1.5 text-xs font-semibold uppercase tracking-widest text-sand/70">{b.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        {trip.description && <p className="max-w-3xl text-lg leading-relaxed text-asphalt/85">{trip.description}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {isOwner && <ButtonLink to={`/trips/${trip.id}/entries/new`} size="lg" icon={<Plus size={20} />}>{t('nav.logMoment')}</ButtonLink>}
          <Button variant="dark" size="lg" icon={<PlayCircle size={18} />} onClick={() => nav(`/trips/${trip.id}/map?replay=1`)} disabled={!entries.length}>{t('trips.replay')}</Button>
          <ButtonLink to={`/trips/${trip.id}/map`} variant="outline" size="lg" icon={<MapIcon size={18} />}>{t('trips.openMap')}</ButtonLink>
          <button
            type="button" aria-pressed={liked} disabled={!me} onClick={() => me && toggleLike(me.id, 'trip', trip.id)}
            className="inline-flex h-14 items-center gap-2 rounded-full border border-asphalt/20 px-6 font-semibold transition hover:bg-asphalt/5 active:scale-95"
          >
            <Heart size={20} className={liked ? 'fill-orange text-orange' : ''} aria-hidden />
            <span aria-label={t('trips.likeLabel')}>{likes.length}</span>
          </button>
          {isOwner ? <ButtonLink to={`/trips/${trip.id}/edit`} variant="ghost" size="lg" icon={<Pencil size={18} />}>{t('common.edit')}</ButtonLink> : author && <FollowButton userId={author.id} size="md" />}
        </div>

        <Tabs<View> className="mt-10" value={view} onChange={setView} tabs={[
          { id: 'timeline', label: t('trips.tabTimeline'), icon: <Route size={18} /> },
          { id: 'map', label: t('nav.map'), icon: <MapIcon size={18} /> },
          { id: 'gallery', label: t('trips.tabGallery'), icon: <ImageIcon size={18} /> },
          { id: 'stats', label: t('trips.tabStats'), icon: <BarChart3 size={18} /> },
        ]} />

        <div className="mt-8" role="tabpanel">
          {view === 'timeline' && (
            entries.length === 0 && isOwner
              ? <EmptyState icon={<Plus size={28} />} title={t('trips.noMomentsTitle')} text={t('trips.noMomentsText')} action={<ButtonLink to={`/trips/${trip.id}/entries/new`} icon={<Plus size={18} />}>{t('nav.logMoment')}</ButtonLink>} />
              : <div className="mx-auto max-w-3xl"><Timeline trip={trip} entries={entries} /></div>
          )}
          {view === 'map' && (
            entries.length === 0 ? <EmptyState icon={<MapIcon size={28} />} title={t('trips.noMapTitle')} text={t('trips.noMapText')} /> : (
              <div>
                <div className="relative h-[60dvh] min-h-96 overflow-hidden rounded-[2rem] shadow-card">
                  <TripMap trip={trip} entries={entries} routes={data.routes.features} />
                </div>
                {!hasRoute && <p className="mt-2 text-xs text-slate">{t('trips.routeApproxNote')}</p>}
                <div className="mt-4 flex justify-end"><ButtonLink to={`/trips/${trip.id}/map`} variant="outline" size="sm" icon={<Maximize2 size={15} />}>{t('trips.openFullscreen')}</ButtonLink></div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {entries.map((e, i) => <Link key={e.id} to={`/entries/${e.id}`} className="block"><EntryCard entry={e} trip={trip} index={i + 1} compact /></Link>)}
                </div>
              </div>
            )
          )}
          {view === 'gallery' && <TripGallery trip={trip} entries={entries} />}
          {view === 'stats' && (entries.length ? <TripCharts stats={stats} entries={entries} /> : <EmptyState icon={<BarChart3 size={28} />} title={t('trips.noStatsTitle')} text={t('trips.noStatsText')} />)}
        </div>

        {visited.length > 0 && (
          <section className="mt-14" aria-label={t('trips.visitedPlaces')}>
            <h2 className="text-4xl">{t('trips.visitedPlaces')}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {visited.map((e) => {
                const place = placeForEntry(data.places, e)
                const label = <>{flagFor(e.country)} {e.placeName}{e.city && e.city !== e.placeName ? `, ${e.city}` : ''}</>
                return place
                  ? <Link key={e.id} to={`/places/${place.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-sand-light px-3.5 py-1.5 text-sm font-medium transition hover:bg-sand">{label}</Link>
                  : <Chip key={e.id}>{label}</Chip>
              })}
            </div>
          </section>
        )}

        {reviews.length > 0 && (
          <section className="mt-14" aria-label={t('trips.reviews')}>
            <h2 className="text-4xl">{t('trips.reviews')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {reviews.map((r) => {
                const place = data.places.find((p) => p.id === r.placeId)
                return (
                  <article key={r.id} className="rounded-3xl bg-white p-5 shadow-card">
                    <div className="flex items-center justify-between gap-3"><Stars value={r.rating} /></div>
                    <h3 className="mt-2 text-2xl font-bold">{r.title}</h3>
                    <p className="mt-1 line-clamp-3 text-sm text-asphalt/80">{r.comment}</p>
                    {place && <Link to={`/places/${place.id}`} className="mt-3 inline-block text-sm font-semibold text-orange hover:underline">{place.name} →</Link>}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <section className="mt-14" aria-label={t('trips.comments')}>
          <h2 className="text-4xl">{t('trips.comments')} <span className="text-slate">({commentCount})</span></h2>
          <div className="mt-4 max-w-3xl"><CommentThread targetType="trip" targetId={trip.id} /></div>
        </section>
      </div>
    </div>
  )
}
