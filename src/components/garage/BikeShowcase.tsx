import { t } from '@/i18n'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Carousel } from '@/components/ui/Carousel'
import { Chip, Stat } from '@/components/ui/Chip'
import { fmtDate, fmtKm, fmtNum } from '@/lib/format'
import type { Motorcycle } from '@/types'

export function PrimaryBadge() {
  return <span className="inline-flex items-center rounded-full bg-orange px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">{t('garage.primary')}</span>
}

export const bikeTitle = (b: Motorcycle) => b.nickname || `${b.brand} ${b.model}`

export function SpecGrid({ bike }: { bike: Motorcycle }) {
  const specs: [string, string][] = [
    [t('garage.spec.displacement'), `${fmtNum(bike.displacementCc)} cc`],
    [t('garage.spec.color'), bike.color || '—'],
    [t('garage.spec.odometer'), fmtKm(bike.odometerKm)],
    [t('garage.spec.tires'), bike.tires || '—'],
    [t('garage.spec.tank'), bike.tankLiters ? `${fmtNum(bike.tankLiters, 1)} L` : '—'],
    [t('garage.spec.acquired'), bike.acquiredAt ? fmtDate(bike.acquiredAt) : '—'],
  ]
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-asphalt/10 sm:grid-cols-3">
      {specs.map(([k, v]) => (
        <div key={k} className="bg-paper p-4 sm:p-5">
          <dt className="eyebrow">{k}</dt>
          <dd className="mt-1 font-display text-2xl font-bold uppercase leading-tight">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function BikeChips({ bike }: { bike: Motorcycle }) {
  if (!bike.accessories.length && !bike.modifications.length) return null
  return (
    <div className="space-y-4">
      {bike.accessories.length > 0 && (
        <div><div className="eyebrow mb-2">{t('garage.accessories')}</div><div className="flex flex-wrap gap-2">{bike.accessories.map((a) => <Chip key={a}>{a}</Chip>)}</div></div>
      )}
      {bike.modifications.length > 0 && (
        <div><div className="eyebrow mb-2">{t('garage.modifications')}</div><div className="flex flex-wrap gap-2">{bike.modifications.map((a) => <Chip key={a} className="bg-forest/10 text-forest">{a}</Chip>)}</div></div>
      )}
    </div>
  )
}

export function BikeStatsRow({ stats }: { stats: { count: number; km: number; countries: number; days: number } }) {
  return (
    <div className="grid grid-cols-2 gap-6 rounded-3xl bg-asphalt p-6 text-paper sm:grid-cols-4 sm:p-8">
      <Stat dark label={t('garage.stat.trips')} value={stats.count} />
      <Stat dark label={t('garage.stat.km')} value={fmtNum(stats.km)} unit="km" />
      <Stat dark label={t('garage.stat.countries')} value={stats.countries} />
      <Stat dark label={t('garage.stat.days')} value={stats.days} />
    </div>
  )
}

/** Magazine-style hero: big carousel + giant nickname overlay. */
export function BikeHero({ bike, link }: { bike: Motorcycle; link?: boolean }) {
  const title = bikeTitle(bike)
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[2rem] bg-asphalt shadow-lift">
      <Carousel photos={bike.photos} alt={title} aspect="aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]" />
      {!bike.photos.length && <div className="grid aspect-[16/9] place-items-center font-display text-3xl uppercase text-sand">{t('garage.noPhotos')}</div>}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-asphalt via-asphalt/60 to-transparent p-6 pb-10 text-paper sm:p-10 sm:pb-12">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {bike.isPrimary && <PrimaryBadge />}
          <span className="eyebrow text-sand">{bike.brand} {bike.model} · {bike.year}</span>
        </div>
        <h2 className="display-lg text-paper">
          {link ? <Link to={`/motorcycles/${bike.id}`} className="pointer-events-auto hover:text-orange">{title}</Link> : title}
        </h2>
      </div>
    </motion.div>
  )
}
