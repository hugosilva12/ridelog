import { ArrowLeft, ArrowRight, Cloud, Fuel, Gauge, Heart, Lock, MapPin, Pencil, Route, Smile, Star, Thermometer, Timer, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CommentThread } from '@/components/feed/CommentThread'
import { placeForEntry } from '@/components/entries/constants'
import { ENTRY_ICON } from '@/components/map/entryIcons'
import { MiniMap } from '@/components/map/MiniMap'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Carousel } from '@/components/ui/Carousel'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { flagFor, fmtDate, fmtKm, fmtNum, tripDay } from '@/lib/format'
import { ENTRY_TYPE_LABEL, moodLabel, weatherLabel } from '@/lib/labels'
import { entriesOf, likesOf } from '@/services/queries'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'

export default function EntryDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { data, entries, trips, users } = useDb()
  const me = useMe()
  const entry = id ? entries.get(id) : undefined
  const trip = entry ? trips.get(entry.tripId) : undefined
  if (!entry || !trip) return <div className="p-8"><EmptyState icon={<MapPin size={28} />} title={t('entries.notFoundTitle')} text={t('entries.notFoundText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>
  const isOwner = me?.id === entry.authorId
  if (trip.visibility === 'private' && me?.id !== trip.authorId)
    return <div className="p-8"><EmptyState icon={<Lock size={28} />} title={t('trips.privateTitle')} text={t('trips.privateText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>

  const list = entriesOf(data, trip.id)
  const idx = list.findIndex((e) => e.id === entry.id)
  const prev = list[idx - 1], next = list[idx + 1]
  const author = users.get(entry.authorId)
  const likes = likesOf(data, 'entry', entry.id)
  const liked = !!me && likes.some((l) => l.userId === me.id)
  const place = placeForEntry(data.places, entry)
  const Icon = ENTRY_ICON[entry.type]
  const day = tripDay(trip.startDate, entry.date)

  const facts: { icon: React.ReactNode; label: string; value: string }[] = [
    entry.distanceKm > 0 && { icon: <Route size={18} />, label: t('entries.fDistance'), value: fmtKm(entry.distanceKm) },
    entry.temperatureC != null && { icon: <Thermometer size={18} />, label: t('entries.fTemperature'), value: `${entry.temperatureC}°C` },
    entry.weather && { icon: <Cloud size={18} />, label: t('entries.fWeather'), value: weatherLabel(entry.weather) },
    entry.mood && { icon: <Smile size={18} />, label: t('entries.fMood'), value: moodLabel(entry.mood) },
    { icon: <Icon size={18} />, label: t('entries.fType'), value: ENTRY_TYPE_LABEL[entry.type] },
    entry.odometerKm != null && { icon: <Gauge size={18} />, label: t('entries.fOdometer'), value: fmtKm(entry.odometerKm) },
    entry.drivingMinutes != null && { icon: <Timer size={18} />, label: t('entries.fDriving'), value: `${Math.floor(entry.drivingMinutes / 60)} h ${entry.drivingMinutes % 60} min` },
    entry.fuelLiters != null && { icon: <Fuel size={18} />, label: t('entries.fFuel'), value: `${fmtNum(entry.fuelLiters, 1)} L` },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string }[]

  const remove = () =>
    useUiStore.getState().askConfirm({
      title: t('entries.deleteTitle'), message: t('entries.deleteMsg'), confirmLabel: t('common.delete'),
      onConfirm: () => { useDataStore.getState().deleteEntry(entry.id); toast(t('entries.deleted'), 'info'); nav(`/trips/${trip.id}`) },
    })

  return (
    <article className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-10">
      <Link to={`/trips/${trip.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-slate hover:text-asphalt"><ArrowLeft size={16} />{trip.title}</Link>

      {entry.photos.length > 0 && <Carousel photos={entry.photos} alt={entry.title} aspect="aspect-[4/3] sm:aspect-[16/9]" className="mt-4 rounded-[2rem]" />}

      <header className="mt-8">
        <div className="eyebrow">{t('trips.dayN', { n: day })} — {entry.time}</div>
        <h1 className="display-lg mt-1 break-words">{entry.title}</h1>
        <p className="mt-2 font-display text-2xl font-semibold uppercase tracking-wide text-asphalt/70">{entry.city}, {entry.country} {flagFor(entry.country)}</p>
        <p className="mt-1 text-sm text-slate">{fmtDate(entry.date, 'd MMM yyyy')} · {entry.timezone.replace('_', ' ')}{author ? ` · ` : ''}{author && <Link to={`/profile/${author.username}`} className="font-semibold hover:underline">{author.name}</Link>}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" aria-pressed={liked} disabled={!me} onClick={() => me && useDataStore.getState().toggleLike(me.id, 'entry', entry.id)} className="inline-flex h-11 items-center gap-2 rounded-full border border-asphalt/20 px-5 font-semibold transition hover:bg-asphalt/5 active:scale-95">
            <Heart size={18} className={liked ? 'fill-orange text-orange' : ''} aria-hidden /><span aria-label={t('trips.likeLabel')}>{likes.length}</span>
          </button>
          <ButtonLink variant="outline" to={place ? `/places/${place.id}` : `/reviews?new=1&entry=${entry.id}`} icon={<Star size={16} />}>{t('entries.reviewPlace')}</ButtonLink>
          {isOwner && <ButtonLink to={`/entries/${entry.id}/edit`} variant="ghost" icon={<Pencil size={16} />}>{t('common.edit')}</ButtonLink>}
          {isOwner && <Button variant="ghost" className="text-red-600 hover:bg-red-50" icon={<Trash2 size={16} />} onClick={remove}>{t('common.delete')}</Button>}
        </div>
      </header>

      {entry.description && <p className="mt-8 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-asphalt/90 first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-7xl first-letter:font-bold first-letter:leading-[0.8] first-letter:text-orange">{entry.description}</p>}

      {entry.rating ? <div className="mt-6 flex items-center gap-2"><Stars value={entry.rating} size={20} /><span className="text-sm font-semibold">{entry.rating}/5</span></div> : null}

      <section className="mt-10" aria-label={t('entries.techSheet')}>
        <h2 className="text-3xl">{t('entries.techSheet')}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="rounded-3xl bg-white p-4 shadow-card">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-orange">{f.icon}{f.label}</dt>
              <dd className="mt-2 font-display text-2xl font-bold leading-tight">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10" aria-label={t('entries.location')}>
        <MiniMap lat={entry.lat} lng={entry.lng} className="h-56 w-full rounded-[2rem] sm:h-72" zoom={10} />
        <p className="mt-2 text-sm text-slate"><MapPin size={14} className="mr-1 inline" />{entry.placeName} · {entry.lat.toFixed(4)}, {entry.lng.toFixed(4)}</p>
      </section>

      {entry.tags.length > 0 && <div className="mt-6 flex flex-wrap gap-2">{entry.tags.map((g) => <Chip key={g}>#{g}</Chip>)}</div>}

      <nav className="mt-12 grid gap-3 sm:grid-cols-2" aria-label={t('entries.navTrip')}>
        {[{ e: prev, dir: 'prev' as const }, { e: next, dir: 'next' as const }].map(({ e, dir }) =>
          e ? (
            <Link key={dir} to={`/entries/${e.id}`} className={`group relative flex min-h-28 items-end overflow-hidden rounded-3xl bg-asphalt p-4 text-paper ${dir === 'next' ? 'sm:col-start-2 sm:text-right' : ''}`}>
              {e.photos[0] && <Photo src={e.photos[0]} alt="" className="absolute inset-0 h-full w-full opacity-50 transition duration-500 group-hover:scale-105" />}
              <div className={`relative w-full ${dir === 'next' ? 'flex flex-col items-end' : ''}`}>
                <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-orange">{dir === 'prev' ? <><ArrowLeft size={14} />{t('trips.previous')}</> : <>{t('trips.next')}<ArrowRight size={14} /></>}</span>
                <span className="font-display text-2xl font-bold uppercase leading-tight">{e.title}</span>
              </div>
            </Link>
          ) : null,
        )}
      </nav>

      <section className="mt-14" aria-label={t('trips.comments')}>
        <h2 className="text-4xl">{t('trips.comments')}</h2>
        <div className="mt-4 max-w-3xl"><CommentThread targetType="entry" targetId={entry.id} /></div>
      </section>
    </article>
  )
}
