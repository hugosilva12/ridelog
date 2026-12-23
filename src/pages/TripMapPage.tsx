import { ArrowLeft, Lock } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { TripMapExperience } from '@/components/map/TripMapExperience'
import { EmptyState } from '@/components/ui/EmptyState'
import { ButtonLink } from '@/components/ui/Button'
import { useDb, useMe } from '@/hooks/useDb'
import { entriesOf } from '@/services/queries'
import { t } from '@/i18n'

export default function TripMapPage() {
  const { id } = useParams()
  const { data, trips } = useDb()
  const me = useMe()
  const [sp] = useSearchParams()
  const trip = id ? trips.get(id) : undefined

  if (!trip) return <div className="p-8"><EmptyState icon={<Lock size={28} />} title={t('trips.notFoundTitle')} text={t('trips.notFoundText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>
  if (trip.visibility === 'private' && trip.authorId !== me?.id)
    return <div className="p-8"><EmptyState icon={<Lock size={28} />} title={t('trips.privateTitle')} text={t('trips.privateText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>

  const entries = entriesOf(data, trip.id)
  return (
    <div className="relative -mb-24 lg:mb-0">
      <Link
        to={`/trips/${trip.id}`} aria-label={t('trips.backToTrip')}
        className="absolute left-3 top-3 z-[1200] flex h-11 items-center gap-2 rounded-full bg-paper px-3.5 text-sm font-semibold shadow-card transition hover:bg-white lg:left-14 lg:pr-5"
      >
        <ArrowLeft size={18} /><span className="hidden lg:inline">{trip.title}</span>
      </Link>
      {entries.length === 0 ? (
        <div className="grid h-[calc(100dvh-4rem)] place-items-center p-6 lg:h-dvh">
          <EmptyState icon={<Lock size={28} />} title={t('trips.noMapTitle')} text={t('trips.noMapText')} action={<ButtonLink to={`/trips/${trip.id}`}>{t('trips.backToTrip')}</ButtonLink>} />
        </div>
      ) : (
        <TripMapExperience trip={trip} entries={entries} routes={data.routes.features} autoReplay={sp.get('replay') === '1'} />
      )}
    </div>
  )
}
