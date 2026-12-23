import { Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { t } from '@/i18n'
import type { PlaceReviewSummary } from '@/services/reviews'

export function Distribution({ summary }: { summary: PlaceReviewSummary }) {
  return (
    <div className="space-y-1.5" aria-label={t('reviews.distribution')}>
      {summary.distribution.map((d) => (
        <div key={d.stars} className="flex items-center gap-3 text-sm">
          <span className="flex w-8 items-center gap-0.5 font-semibold">{d.stars}<Star size={12} className="fill-orange text-orange" /></span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-asphalt/10">
            <motion.div className="h-full rounded-full bg-orange" initial={{ width: 0 }} animate={{ width: `${d.pct}%` }} transition={{ duration: 0.7 }} />
          </div>
          <span className="w-6 text-right text-xs text-slate">{d.count}</span>
        </div>
      ))}
    </div>
  )
}

/** 0-5 gauge bar. */
export function Meter({ label, value, max = 5, suffix }: { label: string; value: number; max?: number; suffix?: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm"><span className="font-medium">{label}</span><span className="font-display text-lg font-bold">{value ? (suffix ? `${Math.round(value)}${suffix}` : value.toFixed(1)) : '—'}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-asphalt/10">
        <motion.div className="h-full rounded-full bg-forest" initial={{ width: 0 }} animate={{ width: `${(value / max) * 100}%` }} transition={{ duration: 0.7 }} />
      </div>
    </div>
  )
}
