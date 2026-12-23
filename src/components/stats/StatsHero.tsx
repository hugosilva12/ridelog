import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { t } from '@/i18n'
import { fmtMoney, fmtNum } from '@/lib/format'
import { convert } from '@/services/currency'
import type { TripStats } from '@/services/stats'
import type { Currency } from '@/types'

function Big({ label, value, unit, note, i }: { label: string; value: ReactNode; unit?: string; note?: string; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.4 }}>
      <div className="font-display text-5xl font-bold leading-none text-paper sm:text-6xl">
        {value}
        {unit && <span className="ml-1.5 text-2xl text-orange">{unit}</span>}
      </div>
      <div className="mt-1.5 text-xs font-semibold uppercase tracking-widest text-sand/70">{label}</div>
      {note && <div className="mt-1 text-xs leading-snug text-sand/50">{note}</div>}
    </motion.div>
  )
}

const fmtDuration = (min: number) => `${Math.floor(min / 60)} ${t('stats.unit.hours')} ${String(Math.round(min % 60)).padStart(2, '0')}`

export function StatsHero({ stats, currency, tripTitle }: { stats: TripStats; currency: Currency; tripTitle: string }) {
  const other = currency !== 'EUR' ? fmtMoney(convert(stats.expensesEur, 'EUR', currency), currency) : null
  const perDay = fmtMoney(convert(stats.expensesPerDayEur, 'EUR', currency), currency)
  return (
    <section aria-label={t('stats.hero.aria', { title: tripTitle })} className="relative overflow-hidden rounded-[2rem] bg-asphalt p-6 sm:p-10">
      <p className="eyebrow text-orange">{t('stats.hero.distance')}</p>
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mt-2 font-display text-[5.5rem] font-bold leading-[0.85] text-paper sm:text-[9rem]">
        {fmtNum(stats.totalKm)}<span className="ml-2 text-4xl text-orange sm:text-6xl">km</span>
      </motion.div>
      <p className="mt-3 max-w-md text-sm text-sand/60">{t('stats.hero.distanceNote')}</p>
      <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-paper/10 pt-8 sm:grid-cols-3 lg:grid-cols-4">
        <Big i={0} label={t('stats.hero.avgDay')} value={fmtNum(stats.avgKmPerDay)} unit="km" />
        <Big i={1} label={t('stats.hero.days')} value={stats.days} />
        <Big i={2} label={t('stats.hero.places')} value={stats.places} />
        <Big i={3} label={t('stats.hero.countries')} value={stats.countries} />
        <Big i={4} label={t('stats.hero.driving')} value={stats.drivingMinutes > 0 ? fmtDuration(stats.drivingMinutes) : '—'} note={stats.drivingMinutes > 0 ? undefined : t('stats.hero.drivingNone')} />
        <Big i={5} label={t('stats.hero.fuel')} value={stats.fuelLiters > 0 ? fmtNum(stats.fuelLiters, 1) : '—'} unit={stats.fuelLiters > 0 ? 'L' : undefined} note={stats.fuelLiters > 0 ? undefined : t('stats.hero.fuelNone')} />
        <Big i={6} label={t('stats.hero.consumption')} value={stats.consumption !== null ? fmtNum(stats.consumption, 1) : '—'} unit={stats.consumption !== null ? 'l/100km' : undefined} note={stats.consumption !== null ? undefined : t('stats.hero.consumptionNone')} />
        <Big i={7} label={t('stats.hero.expenses')} value={fmtMoney(stats.expensesEur)} note={other ? `≈ ${other}` : undefined} />
        <Big i={8} label={t('stats.hero.perDay')} value={perDay} />
      </div>
    </section>
  )
}
