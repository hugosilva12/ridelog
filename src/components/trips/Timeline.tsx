import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { EmptyState } from '@/components/ui/EmptyState'
import { MapPin } from 'lucide-react'
import type { Trip, TripEntry } from '@/types'
import { EntryCard } from './EntryCard'
import { t } from '@/i18n'

/** Vertical timeline joined by a dashed "road" line. Newest last (chronological). */
export function Timeline({ trip, entries, reverse }: { trip: Trip; entries: TripEntry[]; reverse?: boolean }) {
  const sorted = useMemo(() => {
    const s = [...entries].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    return s.map((e, i) => ({ e, n: i + 1 }))
  }, [entries])
  const list = reverse ? [...sorted].reverse() : sorted
  if (!list.length) return <EmptyState icon={<MapPin size={28} />} title={t('trips.noMomentsTitle')} text={t('trips.noMomentsText')} />
  return (
    <ol className="relative space-y-8 pl-8 sm:pl-12">
      <span className="road-line absolute bottom-4 left-[11px] top-4 sm:left-[19px]" aria-hidden />
      {list.map(({ e, n }) => (
        <motion.li key={e.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.4 }} className="relative">
          <span className="absolute -left-8 top-6 grid h-6 w-6 place-items-center rounded-full border-4 border-paper bg-orange sm:-left-12 sm:h-10 sm:w-10 sm:border-[6px]" aria-hidden />
          <EntryCard entry={e} trip={trip} index={n} />
        </motion.li>
      ))}
    </ol>
  )
}
