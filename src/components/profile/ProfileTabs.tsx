import { t } from '@/i18n'
import { BookOpen, Bike, MapPin, Star as StarIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PointsMap, type MapPoint } from '@/components/map/PointsMap'
import { EntryCard } from '@/components/trips/EntryCard'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { fmtKm, fmtRelative, fmtDate, fmtNum } from '@/lib/format'
import type { Dataset, Motorcycle, Review } from '@/types'

export function BikeMiniCard({ bike }: { bike: Motorcycle }) {
  return (
    <Link to={`/motorcycles/${bike.id}`} className="group relative block overflow-hidden rounded-[1.75rem] bg-asphalt shadow-card">
      <Photo src={bike.photos[0]} alt={bike.nickname || bike.model} className="aspect-[4/3] transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-asphalt via-asphalt/20 to-transparent" />
      {bike.isPrimary && <span className="absolute left-4 top-4 rounded-full bg-orange px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">{t('profile.bikePrimary')}</span>}
      <div className="absolute inset-x-0 bottom-0 p-5 text-paper">
        <h3 className="text-4xl font-bold leading-[0.9]">{bike.nickname || `${bike.brand} ${bike.model}`}</h3>
        <p className="mt-1 text-sm text-sand">{bike.brand} {bike.model} · {bike.year} · {fmtNum(bike.displacementCc)} cc · {fmtKm(bike.odometerKm)}</p>
      </div>
    </Link>
  )
}

export function ReviewRow({ review, data }: { review: Review; data: Dataset }) {
  const place = data.places.find((p) => p.id === review.placeId)
  return (
    <Link to={`/places/${review.placeId}`} className="flex gap-4 rounded-3xl bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
      <Photo src={review.photos[0] ?? place?.photos[0]} alt={place?.name ?? t('profile.place')} className="h-24 w-24 shrink-0 rounded-2xl" />
      <div className="min-w-0">
        <div className="eyebrow truncate">{place?.name ?? t('profile.place')}</div>
        <Stars value={review.rating} size={14} className="my-1" />
        <h4 className="truncate text-xl font-bold normal-case">{review.title}</h4>
        <p className="line-clamp-2 text-sm text-slate">{review.comment}</p>
        <div className="mt-1 text-xs text-slate">{fmtRelative(review.createdAt)}</div>
      </div>
    </Link>
  )
}

export function VisitedMap({ points }: { points: MapPoint[] }) {
  if (!points.length) return <EmptyState icon={<MapPin size={28} />} title={t('profile.noVisited')} text={t('profile.noVisitedText')} />
  return (
    <div>
      <p className="mb-3 text-sm text-slate">{t('profile.visitedCount', { n: points.length })}</p>
      <PointsMap points={points} className="h-[26rem] w-full rounded-[2rem] sm:h-[34rem]" />
    </div>
  )
}

export function PhotoMosaic({ photos, onOpen }: { photos: { src: string; alt: string }[]; onOpen: (i: number) => void }) {
  if (!photos.length) return <EmptyState icon={<BookOpen size={28} />} title={t('profile.noPhotos')} text={t('profile.noPhotosText')} />
  return (
    <div className="grid auto-rows-[9rem] grid-cols-2 gap-2 sm:auto-rows-[12rem] sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((p, i) => (
        <button key={p.src + i} onClick={() => onOpen(i)} aria-label={t('profile.openPhoto', { alt: p.alt })}
          className={`group overflow-hidden rounded-2xl ${i % 7 === 0 ? 'row-span-2 col-span-2' : i % 5 === 3 ? 'row-span-2' : ''}`}>
          <Photo src={p.src} alt={p.alt} className="h-full w-full transition duration-500 group-hover:scale-105" />
        </button>
      ))}
    </div>
  )
}

export interface Activity { id: string; at: string; label: string; href: string }
export function ActivityList({ items }: { items: Activity[] }) {
  if (!items.length) return null
  return (
    <section>
      <h3 className="mb-3 text-3xl">{t('profile.activity')}</h3>
      <ul className="divide-y divide-asphalt/10 rounded-3xl bg-white shadow-card">
        {items.map((a) => (
          <li key={a.id}>
            <Link to={a.href} className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-sand-light/60">
              <span className="min-w-0 truncate text-[15px]">{a.label}</span>
              <span className="shrink-0 text-xs text-slate">{fmtRelative(a.at)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export { Bike, StarIcon, Chip, fmtDate, EntryCard }
