import { Plus, Route } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { TripCard } from '@/components/trips/TripCard'
import { useDb, useMe } from '@/hooks/useDb'
import { STATUS_LABEL } from '@/lib/labels'
import type { TripStatus } from '@/types'
import { t } from '@/i18n'

type Filter = 'all' | TripStatus

export default function Trips() {
  const { data } = useDb()
  const me = useMe()
  const [filter, setFilter] = useState<Filter>('all')
  const FILTERS: { id: Filter; label: string }[] = [
    { id: 'all', label: t('trips.all') },
    { id: 'planning', label: STATUS_LABEL.planning },
    { id: 'ongoing', label: STATUS_LABEL.ongoing },
    { id: 'completed', label: STATUS_LABEL.completed },
    ]

  const mine = useMemo(() => data.trips.filter((t) => t.authorId === me?.id).sort((a, b) => b.startDate.localeCompare(a.startDate)), [data.trips, me?.id])
  const filtered = mine.filter((t) => filter === 'all' || t.status === filter)
  const ongoing = filtered.find((t) => t.status === 'ongoing')
  const rest = filtered.filter((t) => t !== ongoing)
  const community = useMemo(() => data.trips.filter((t) => t.visibility === 'public' && t.authorId !== me?.id).sort((a, b) => b.startDate.localeCompare(a.startDate)), [data.trips, me?.id])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">{t('trips.eyebrow')}</div>
          <h1 className="display-lg mt-1">{t('trips.myTrips')}</h1>
        </div>
        <ButtonLink to="/trips/new" size="lg" icon={<Plus size={20} />}>{t('trips.new')}</ButtonLink>
      </header>

      <div className="scrollbar-none mt-8 flex gap-2 overflow-x-auto" role="group" aria-label={t('trips.filterByStatus')}>
        {FILTERS.map((f) => <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}{f.id !== 'all' ? ` · ${mine.filter((t) => t.status === f.id).length}` : ` · ${mine.length}`}</Chip>)}
      </div>

      {mine.length === 0 ? (
        <div className="mt-10"><EmptyState icon={<Route size={28} />} title={t('trips.emptyTitle')} text={t('trips.emptyText')} action={<ButtonLink to="/trips/new" icon={<Plus size={18} />}>{t('trips.create')}</ButtonLink>} /></div>
      ) : filtered.length === 0 ? (
        <div className="mt-10"><EmptyState icon={<Route size={28} />} title={t('trips.noneInStatusTitle')} text={t('trips.noneInStatusText')} /></div>
      ) : (
        <div className="mt-8 space-y-8">
          {ongoing && (
            <section aria-label={t('trips.ongoingNow')}>
              <div className="mb-3 flex items-center gap-2 eyebrow"><span className="h-2 w-2 animate-pulse rounded-full bg-orange" />{t('trips.ongoingNow')}</div>
              <TripCard trip={ongoing} />
            </section>
          )}
          {rest.length > 0 && (
            <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label={t('trips.myTrips')}>
              {rest.map((t) => <TripCard key={t.id} trip={t} />)}
            </section>
          )}
        </div>
      )}

      <section className="mt-16" aria-label={t('trips.community')}>
        <div className="eyebrow">{t('trips.inspire')}</div>
        <h2 className="display-lg mt-1 text-4xl sm:text-5xl">{t('trips.community')}</h2>
        {community.length === 0 ? (
          <div className="mt-6"><EmptyState icon={<Route size={28} />} title={t('trips.noPublicTitle')} text={t('trips.noPublicText')} /></div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {community.map((t, i) => <TripCard key={t.id} trip={t} tall={i % 5 === 0} />)}
          </div>
        )}
      </section>
    </div>
  )
}
