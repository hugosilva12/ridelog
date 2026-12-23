import { Thermometer, Route as RouteIcon, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Carousel } from '@/components/ui/Carousel'
import { Chip } from '@/components/ui/Chip'
import { Photo } from '@/components/ui/Photo'
import { ENTRY_ICON } from '@/components/map/entryIcons'
import { ENTRY_TYPE_LABEL, weatherLabel } from '@/lib/labels'
import { flagFor, fmtDate, fmtKm, tripDay } from '@/lib/format'
import { cn } from '@/components/ui/cn'
import type { Trip, TripEntry } from '@/types'
import { t } from '@/i18n'

/** A single diary stop. Used in the timeline and the map side panel (compact). */
export function EntryCard({ entry, trip, index, active, compact, onClick }: { entry: TripEntry; trip: Trip; index?: number; active?: boolean; compact?: boolean; onClick?: () => void }) {
  const Icon = ENTRY_ICON[entry.type]
  const day = tripDay(trip.startDate, entry.date)
  return (
    <article
      onClick={onClick}
      className={cn('overflow-hidden rounded-3xl bg-white shadow-card transition', onClick && 'cursor-pointer hover:shadow-lift', active && 'ring-2 ring-orange')}
      aria-current={active || undefined}
    >
      {compact && entry.photos[0] && <Photo src={entry.photos[0]} alt={entry.title} className="h-32 w-full" />}
      {!compact && entry.photos.length > 0 && <Carousel photos={entry.photos} alt={entry.title} aspect="aspect-[16/10]" />}
      <div className={compact ? 'p-4' : 'p-5 sm:p-6'}>
        <div className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.18em] text-orange">
          {index != null && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-asphalt px-1.5 text-xs text-paper">{index}</span>}
          {t('trips.dayN', { n: day })} — {entry.time}
          <span className="ml-auto flex items-center gap-1 text-slate"><Icon size={14} />{ENTRY_TYPE_LABEL[entry.type]}</span>
        </div>
        <h3 className={cn('mt-1 font-bold leading-[0.95]', compact ? 'text-2xl' : 'text-3xl sm:text-4xl')}>{entry.title}</h3>
        <div className="mt-1 text-sm font-medium text-asphalt/70">{entry.city}, {entry.country} {flagFor(entry.country)} · {fmtDate(entry.date, 'd MMM yyyy')}</div>
        <p className={cn('mt-3 text-[15px] leading-relaxed text-asphalt/85', compact && 'line-clamp-3')}>{entry.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
          {entry.distanceKm > 0 && <span className="inline-flex items-center gap-1.5"><RouteIcon size={15} className="text-orange" />{fmtKm(entry.distanceKm)}</span>}
          {entry.temperatureC != null && <span className="inline-flex items-center gap-1.5"><Thermometer size={15} className="text-orange" />{entry.temperatureC}°C</span>}
          <span className="font-normal text-slate">{weatherLabel(entry.weather)}</span>
          {entry.rating ? <span className="inline-flex items-center gap-1"><Star size={14} className="fill-orange text-orange" />{entry.rating}</span> : null}
        </div>
        {!compact && entry.tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{entry.tags.map((t) => <Chip key={t}>#{t}</Chip>)}</div>}
        {!compact && <Link to={`/entries/${entry.id}`} className="mt-4 inline-block text-sm font-semibold text-orange hover:underline">{t('trips.openEntry')} →</Link>}
      </div>
    </article>
  )
}
