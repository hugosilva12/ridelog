import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Photo } from '@/components/ui/Photo'
import { cn } from '@/components/ui/cn'
import { useDb } from '@/hooks/useDb'
import { STATUS_LABEL } from '@/lib/labels'
import { fmtKm, fmtShort } from '@/lib/format'
import { computeTripStats } from '@/services/stats'
import type { Trip } from '@/types'
import { t } from '@/i18n'

export function StatusBadge({ status, className }: { status: Trip['status']; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider', status === 'ongoing' ? 'bg-orange text-white' : status === 'planning' ? 'bg-sand text-asphalt' : 'bg-forest text-paper', className)}>
      {status === 'ongoing' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}
      {STATUS_LABEL[status]}
    </span>
  )
}

/** Large editorial trip card: cover photo with title overlay. */
export function TripCard({ trip, tall, className }: { trip: Trip; tall?: boolean; className?: string }) {
  const { data, users } = useDb()
  const author = users.get(trip.authorId)
  const entries = data.tripEntries.filter((e) => e.tripId === trip.id)
  const stats = computeTripStats(trip, entries, [])
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className={className}>
      <Link to={`/trips/${trip.id}`} className="group relative block overflow-hidden rounded-[1.75rem] bg-asphalt shadow-card">
        <Photo src={trip.cover} alt={trip.title} className={cn('w-full transition duration-700 group-hover:scale-105', tall ? 'aspect-[3/4]' : 'aspect-[4/3]')} />
        <div className="absolute inset-0 bg-gradient-to-t from-asphalt via-asphalt/30 to-transparent" />
        <StatusBadge status={trip.status} className="absolute left-4 top-4" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-paper">
          <h3 className="text-4xl font-bold leading-[0.9]">{trip.title}</h3>
          <div className="mt-2 flex items-center gap-2 text-sm text-sand">
            {author && <Avatar src={author.avatar} name={author.name} size="xs" />}
            <span className="truncate">{author?.name}</span>
          </div>
          <div className="mt-3 flex gap-4 font-display text-lg font-semibold uppercase tracking-wide">
            <span>{fmtKm(stats.totalKm)}</span><span className="text-sand/60">·</span><span>{t('trips.nCountries', { n: trip.countries.length })}</span><span className="text-sand/60">·</span><span>{fmtShort(trip.startDate)}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
