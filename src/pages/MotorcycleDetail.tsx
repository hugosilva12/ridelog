import { t } from '@/i18n'
import { ArrowLeft, Bike } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BikeActions } from '@/components/garage/BikeActions'
import { BikeChips, BikeHero, BikeStatsRow, SpecGrid, bikeTitle } from '@/components/garage/BikeShowcase'
import { bikeStats } from '@/components/garage/bikeStats'
import { TripCard } from '@/components/trips/TripCard'
import { Avatar } from '@/components/ui/Avatar'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field, Select } from '@/components/ui/Field'
import { Photo } from '@/components/ui/Photo'
import { useDb, useMe } from '@/hooks/useDb'
import { useDataStore } from '@/stores/dataStore'
import { toast } from '@/stores/uiStore'

export default function MotorcycleDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const me = useMe()
  const { data, bikes, users } = useDb()
  const updateTrip = useDataStore((s) => s.updateTrip)
  const bike = id ? bikes.get(id) : undefined

  if (!bike) {
    return (
      <div className="px-4 py-20">
        <EmptyState icon={<Bike size={28} />} title={t('garage.detail.notFound')} text={t('garage.detail.notFoundText')} action={<ButtonLink to="/garage">{t('garage.detail.goGarage')}</ButtonLink>} />
      </div>
    )
  }
  const owner = users.get(bike.ownerId)
  const mine = me?.id === bike.ownerId
  const st = bikeStats(data, bike.id)
  const trips = mine ? st.trips : st.trips.filter((tr) => tr.visibility === 'public')
  const myTrips = mine ? data.trips.filter((tr) => tr.authorId === me.id) : []

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-8 lg:py-12">
      <Link to={mine ? '/garage' : owner ? `/profile/${owner.username}` : '/'} className="inline-flex items-center gap-2 text-sm font-semibold text-slate hover:text-asphalt"><ArrowLeft size={16} />{mine ? t('garage.title') : t('common.back')}</Link>
      <BikeHero bike={bike} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        {owner && (
          <Link to={`/profile/${owner.username}`} className="flex items-center gap-3">
            <Avatar src={owner.avatar} name={owner.name} />
            <span><span className="eyebrow block">{t('garage.detail.owner')}</span><span className="font-semibold">{owner.name}</span></span>
          </Link>
        )}
        {mine && <BikeActions bike={bike} onDeleted={() => nav('/garage')} />}
      </div>
      {bike.description && <p className="max-w-3xl text-lg leading-relaxed text-asphalt/80">{bike.description}</p>}
      <SpecGrid bike={bike} />
      <BikeChips bike={bike} />
      <BikeStatsRow stats={{ ...st, count: trips.length }} />

      <section>
        <h2 className="mb-4 text-4xl">{t('garage.detail.tripsWith', { name: bikeTitle(bike) })}</h2>
        {trips.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{trips.map((tr) => <TripCard key={tr.id} trip={tr} />)}</div>
          : <p className="text-slate">{t('garage.detail.noTrips')}</p>}
      </section>

      {bike.photos.length > 1 && (
        <section>
          <h2 className="mb-4 text-4xl">{t('garage.detail.gallery')}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {bike.photos.map((p, i) => <Photo key={p + i} src={p} alt={`${bikeTitle(bike)} ${i + 1}`} className={`rounded-3xl ${i % 5 === 0 ? 'col-span-2 aspect-[16/9] sm:col-span-2' : 'aspect-square'}`} />)}
          </div>
        </section>
      )}

      {mine && (
        <section className="rounded-[2rem] bg-sand-light p-6 sm:p-8">
          <h2 className="text-3xl">{t('garage.detail.link')}</h2>
          <p className="mb-5 mt-1 text-sm text-slate">{t('garage.detail.linkHint')}</p>
          {myTrips.length === 0 ? <p className="text-slate">{t('garage.detail.noMyTrips')}</p> : (
            <div className="grid gap-4 sm:grid-cols-2">
              {myTrips.map((tr) => (
                <Field key={tr.id} label={tr.title}>
                  <Select value={tr.motorcycleId} onChange={(e) => { updateTrip(tr.id, { motorcycleId: e.target.value }); toast(t('garage.detail.tripUpdated'), 'success') }}>
                    <option value="">{t('garage.detail.noBike')}</option>
                    {data.motorcycles.filter((m) => m.ownerId === me.id).map((m) => <option key={m.id} value={m.id}>{bikeTitle(m)} ({m.brand} {m.model})</option>)}
                  </Select>
                </Field>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
