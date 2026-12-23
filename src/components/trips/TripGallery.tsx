import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Photo } from '@/components/ui/Photo'
import { t } from '@/i18n'
import { fmtDate, tripDay } from '@/lib/format'
import type { Trip, TripEntry } from '@/types'

const ASPECTS = ['aspect-[4/5]', 'aspect-square', 'aspect-[4/3]', 'aspect-[3/4]', 'aspect-[5/4]', 'aspect-[3/5]']

/** Masonry mosaic of every entry photo, with a lightbox that shows the entry caption. */
export function TripGallery({ trip, entries }: { trip: Trip; entries: TripEntry[] }) {
  const items = useMemo(
    () => [...entries].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).flatMap((e) => e.photos.map((src, k) => ({ src, entry: e, key: `${e.id}-${k}` }))),
    [entries],
  )
  const [open, setOpen] = useState<number | null>(null)
  if (!items.length) return <EmptyState icon={<ImageOff size={28} />} title={t('trips.noPhotosTitle')} text={t('trips.noPhotosText')} />
  const cur = open != null ? items[open] : null
  const go = (d: number) => setOpen((i) => (i == null ? i : (i + d + items.length) % items.length))
  return (
    <>
      <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
        {items.map((it, i) => (
          <button key={it.key} type="button" onClick={() => setOpen(i)} aria-label={it.entry.title} className="group relative mb-3 block w-full overflow-hidden rounded-2xl break-inside-avoid">
            <Photo src={it.src} alt={it.entry.title} className={`w-full transition duration-500 group-hover:scale-105 ${ASPECTS[i % ASPECTS.length]}`} />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-asphalt/80 to-transparent p-3 text-left text-xs font-semibold text-paper opacity-0 transition group-hover:opacity-100">{it.entry.title}</span>
          </button>
        ))}
      </div>
      <Modal open={open != null} onClose={() => setOpen(null)} title={cur?.entry.title ?? ''} wide>
        {cur && (
          <div>
            <div className="relative">
              <Photo src={cur.src} alt={cur.entry.title} className="max-h-[60dvh] min-h-64 w-full rounded-2xl" eager />
              {items.length > 1 && (
                <>
                  <IconButton label={t('trips.previous')} onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 shadow"><ChevronLeft size={20} /></IconButton>
                  <IconButton label={t('trips.next')} onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 shadow"><ChevronRight size={20} /></IconButton>
                </>
              )}
            </div>
            <div className="mt-3 text-xs font-semibold uppercase tracking-widest text-orange">{t('trips.dayN', { n: tripDay(trip.startDate, cur.entry.date) })} · {fmtDate(cur.entry.date, 'd MMM yyyy')} · {cur.entry.city}</div>
            <p className="mt-1 line-clamp-3 text-sm text-asphalt/80">{cur.entry.description}</p>
            <Link to={`/entries/${cur.entry.id}`} className="mt-2 inline-block text-sm font-semibold text-orange hover:underline">{t('trips.openEntry')} →</Link>
            <span className="float-right text-xs text-slate">{(open ?? 0) + 1}/{items.length}</span>
          </div>
        )}
      </Modal>
    </>
  )
}
