import { t } from '@/i18n'
import { Bike, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AddBikeModal, BikeActions } from '@/components/garage/BikeActions'
import { BikeChips, BikeHero, BikeStatsRow, SpecGrid } from '@/components/garage/BikeShowcase'
import { bikeStats } from '@/components/garage/bikeStats'
import { TripCard } from '@/components/trips/TripCard'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useDb, useMe } from '@/hooks/useDb'

export default function Garage() {
  const me = useMe()
  const { data } = useDb()
  const [adding, setAdding] = useState(false)
  if (!me) return null
  const bikes = data.motorcycles.filter((m) => m.ownerId === me.id).sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.brand.localeCompare(b.brand))

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">{t('garage.eyebrow')}</div>
          <h1 className="display-xl">{t('garage.title')}</h1>
          <p className="mt-2 text-slate">{bikes.length === 1 ? t('garage.count.one') : t('garage.count.other', { n: bikes.length })} · {t('garage.subtitle')}</p>
        </div>
        <Button icon={<Plus size={18} />} onClick={() => setAdding(true)}>{t('garage.add')}</Button>
      </header>

      {bikes.length === 0 && (
        <EmptyState icon={<Bike size={28} />} title={t('garage.empty.title')} text={t('garage.empty.text')}
          action={<Button icon={<Plus size={18} />} onClick={() => setAdding(true)}>{t('garage.add')}</Button>} />
      )}

      {bikes.map((bike) => {
        const st = bikeStats(data, bike.id)
        return (
          <article key={bike.id} className="space-y-6">
            <BikeHero bike={bike} link />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BikeActions bike={bike} />
              <Link to={`/motorcycles/${bike.id}`} className="text-sm font-semibold text-orange hover:underline">{t('garage.viewPage')}</Link>
            </div>
            {bike.description && <p className="max-w-3xl text-lg leading-relaxed text-asphalt/80">{bike.description}</p>}
            <SpecGrid bike={bike} />
            <BikeChips bike={bike} />
            <BikeStatsRow stats={st} />
            {st.trips.length > 0 && (
              <div>
                <h3 className="mb-4 text-3xl">{t('garage.tripsWith')}</h3>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{st.trips.map((tr) => <TripCard key={tr.id} trip={tr} />)}</div>
              </div>
            )}
          </article>
        )
      })}
      <AddBikeModal open={adding} onClose={() => setAdding(false)} ownerId={me.id} />
    </div>
  )
}
