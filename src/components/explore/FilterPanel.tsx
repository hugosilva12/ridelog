import { SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { t } from '@/i18n'
import { PLACE_CATEGORY_LABEL, TRIP_TYPE_LABEL } from '@/lib/labels'
import { activeFilterCount, BIKE_TYPES, bikeTypeLabel, distanceLabel, durationLabel, type BikeType, type DistanceBucket, type DurationBucket, type ExploreFilters } from '@/services/explore'
import { PLACE_CATEGORIES, type PlaceCategory, type TripType } from '@/types'

const TRIP_TYPES = Object.keys(TRIP_TYPE_LABEL) as TripType[]
const DURATIONS: DurationBucket[] = ['short', 'medium', 'long']
const DISTANCES: DistanceBucket[] = ['lt1000', '1000-3000', '3000-7000', 'gt7000']

function Sel({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate">{label}</span>
      <Select value={value} onChange={(e) => onChange(e.target.value)} className="!py-2.5 text-sm"><option value="">{t('explore.f.any')}</option>{children}</Select>
    </label>
  )
}

/** Collapsible on mobile, always open on desktop. */
export function FilterPanel({ filters, onChange, countries }: { filters: ExploreFilters; onChange: (f: ExploreFilters) => void; countries: string[] }) {
  const [open, setOpen] = useState(false)
  const n = activeFilterCount(filters)
  const set = (p: Partial<ExploreFilters>) => onChange({ ...filters, ...p })
  return (
    <div>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold shadow-card lg:hidden">
        <SlidersHorizontal size={16} />{t('explore.filters')}{n > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-xs text-white">{n}</span>}
      </button>
      <div className={`${open ? 'mt-3 grid' : 'hidden'} gap-3 rounded-3xl bg-white p-4 shadow-card sm:grid-cols-2 lg:mt-0 lg:grid lg:grid-cols-4 xl:grid-cols-7`}>
        <Sel label={t('explore.f.country')} value={filters.country ?? ''} onChange={(v) => set({ country: v || undefined })}>{countries.map((c) => <option key={c} value={c}>{c}</option>)}</Sel>
        <Sel label={t('explore.f.bike')} value={filters.bikeType ?? ''} onChange={(v) => set({ bikeType: (v || undefined) as BikeType | undefined })}>{BIKE_TYPES.map((b) => <option key={b} value={b}>{bikeTypeLabel(b)}</option>)}</Sel>
        <Sel label={t('explore.f.tripType')} value={filters.tripType ?? ''} onChange={(v) => set({ tripType: (v || undefined) as TripType | undefined })}>{TRIP_TYPES.map((x) => <option key={x} value={x}>{TRIP_TYPE_LABEL[x]}</option>)}</Sel>
        <Sel label={t('explore.f.duration')} value={filters.duration ?? ''} onChange={(v) => set({ duration: (v || undefined) as DurationBucket | undefined })}>{DURATIONS.map((x) => <option key={x} value={x}>{durationLabel(x)}</option>)}</Sel>
        <Sel label={t('explore.f.distance')} value={filters.distance ?? ''} onChange={(v) => set({ distance: (v || undefined) as DistanceBucket | undefined })}>{DISTANCES.map((x) => <option key={x} value={x}>{distanceLabel(x)}</option>)}</Sel>
        <Sel label={t('explore.f.rating')} value={String(filters.minRating ?? '')} onChange={(v) => set({ minRating: v ? Number(v) : undefined })}>{[3, 4, 4.5].map((x) => <option key={x} value={x}>{t('explore.f.stars', { n: x })}</option>)}</Sel>
        <Sel label={t('explore.f.category')} value={filters.placeCategory ?? ''} onChange={(v) => set({ placeCategory: (v || undefined) as PlaceCategory | undefined })}>{PLACE_CATEGORIES.map((x) => <option key={x} value={x}>{PLACE_CATEGORY_LABEL[x]}</option>)}</Sel>
        {n > 0 && <div className="sm:col-span-2 lg:col-span-4 xl:col-span-7"><Button variant="ghost" size="sm" icon={<X size={14} />} onClick={() => onChange({})}>{t('explore.clearFilters')}</Button></div>}
      </div>
    </div>
  )
}
