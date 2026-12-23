import { Backpack, Bike, MapPin, Mountain, ParkingCircle, PenLine, Route, Star, ThumbsUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MiniMap } from '@/components/map/MiniMap'
import { Distribution, Meter } from '@/components/reviews/RatingBars'
import { ReviewCard } from '@/components/reviews/ReviewCard'
import { ReviewForm, type ReviewFormInit } from '@/components/reviews/ReviewForm'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Field'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { useDb } from '@/hooks/useDb'
import { t } from '@/i18n'
import { flagFor } from '@/lib/format'
import { PLACE_CATEGORY_LABEL } from '@/lib/labels'
import { sortReviews, summarizeReviews, type ReviewSort } from '@/services/reviews'
import type { Review } from '@/types'

export default function PlaceDetail() {
  const { id } = useParams()
  const { data, places } = useDb()
  const place = id ? places.get(id) : undefined
  const [sort, setSort] = useState<ReviewSort>('helpful')
  const [form, setForm] = useState<ReviewFormInit | null>(null)
  const reviews = useMemo(() => data.reviews.filter((r) => r.placeId === id), [data.reviews, id])
  const summary = useMemo(() => summarizeReviews(reviews), [reviews])
  const sorted = useMemo(() => sortReviews(reviews, sort), [reviews, sort])

  if (!place) {
    return (
      <div className="px-4 py-16">
        <EmptyState icon={<MapPin size={28} />} title={t('place.notFound')} text={t('place.notFoundText')} action={<ButtonLink to="/reviews" variant="dark">{t('place.seeReviews')}</ButtonLink>} />
      </div>
    )
  }
  const hero = place.photos[0] ?? reviews.flatMap((r) => r.photos)[0]
  const feats = [
    { icon: <ParkingCircle size={20} />, label: t('reviews.f.parking'), pct: summary.secureParkingPct },
    { icon: <Route size={20} />, label: t('reviews.f.paved'), pct: summary.pavedAccessPct },
    { icon: <Mountain size={20} />, label: t('reviews.f.offroad'), pct: summary.offroadAccessPct },
    { icon: <Backpack size={20} />, label: t('reviews.f.gear'), pct: summary.gearSpacePct },
  ]
  const hasScores = summary.roadQuality > 0 || summary.difficulty > 0 || summary.scenic > 0

  return (
    <div className="pb-16">
      <section className="relative h-[52vh] min-h-[22rem] overflow-hidden bg-asphalt">
        <Photo src={hero} alt={place.name} className="absolute inset-0 h-full w-full" eager />
        <div className="absolute inset-0 bg-gradient-to-t from-asphalt via-asphalt/40 to-asphalt/10" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-8 text-paper sm:px-8">
          <span className="rounded-full bg-orange px-3 py-1 text-xs font-bold uppercase tracking-wider">{PLACE_CATEGORY_LABEL[place.category]}</span>
          <h1 className="display-xl mt-3 text-paper">{place.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-sand"><MapPin size={16} />{place.city}, {place.country} {flagFor(place.country)}</p>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-6xl gap-8 px-4 sm:px-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          {place.description && <p className="max-w-2xl text-lg leading-relaxed text-asphalt/85">{place.description}</p>}

          <section className="grid gap-6 rounded-[2rem] bg-white p-6 shadow-card sm:grid-cols-[auto_1fr] sm:p-8">
            <div className="text-center sm:text-left">
              <div className="font-display text-7xl font-bold leading-none">{summary.count ? summary.average.toFixed(1) : '—'}</div>
              <Stars value={summary.average} size={26} className="mt-2" />
              <div className="mt-1 text-sm text-slate">{summary.count === 1 ? t('place.reviewOne') : t('place.reviewCount', { n: summary.count })}</div>
            </div>
            <Distribution summary={summary} />
          </section>

          {summary.count > 0 && (
            <section>
              <h2 className="text-4xl font-bold">{t('place.forRiders')}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-3xl bg-forest p-5 text-paper"><ThumbsUp size={20} /><div className="mt-2 font-display text-4xl font-bold">{summary.recommendedPct}%</div><div className="text-sm text-sand">{t('place.recommends')}</div></div>
                <div className="rounded-3xl bg-asphalt p-5 text-paper"><Bike size={20} /><div className="mt-2 font-display text-4xl font-bold">{summary.bikerFriendlyPct}%</div><div className="text-sm text-sand">{t('place.suitable')}</div></div>
                <div className="rounded-3xl bg-sand p-5"><Star size={20} /><div className="mt-2 font-display text-4xl font-bold">{'€'.repeat(Math.max(1, Math.round(summary.avgPriceLevel)))}</div><div className="text-sm text-slate">{t('place.avgPrice')}</div></div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {feats.map((f) => (
                  <div key={f.label} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-sand text-forest">{f.icon}</span>
                    <div className="flex-1"><div className="text-sm font-semibold">{f.label}</div><div className="text-xs text-slate">{t('place.confirm', { n: f.pct })}</div></div>
                  </div>
                ))}
              </div>
              {hasScores && (
                <div className="mt-4 space-y-4 rounded-3xl bg-white p-6 shadow-card">
                  <Meter label={t('reviews.f.roadQuality')} value={summary.roadQuality} />
                  <Meter label={t('reviews.f.difficultyFull')} value={summary.difficulty} />
                  <Meter label={t('reviews.f.scenicFull')} value={summary.scenic} />
                </div>
              )}
            </section>
          )}

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-4xl font-bold">{t('reviews.title')}</h2>
              <Select aria-label={t('reviews.sort')} className="w-auto" value={sort} onChange={(e) => setSort(e.target.value as ReviewSort)}>
                <option value="helpful">{t('reviews.sort.helpful')}</option><option value="recent">{t('reviews.sort.recent')}</option><option value="best">{t('reviews.sort.bestShort')}</option>
              </Select>
            </div>
            <div className="mt-4 space-y-5">
              {sorted.map((r) => <ReviewCard key={r.id} review={r} onEdit={(rv: Review) => setForm({ review: rv })} />)}
              {!sorted.length && <EmptyState icon={<Star size={28} />} title={t('place.noReviews')} text={t('place.noReviewsText')} action={<Button onClick={() => setForm({ placeId: place.id })}>{t('place.rate')}</Button>} />}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Button size="lg" className="w-full" icon={<PenLine size={18} />} onClick={() => setForm({ placeId: place.id })}>{t('place.rate')}</Button>
          <MiniMap lat={place.lat} lng={place.lng} className="h-60 w-full rounded-3xl" zoom={11} />
          <Link to="/map" className="block text-center text-sm font-semibold text-orange hover:underline">{t('place.seeOnMap')}</Link>
        </aside>
      </div>
      <ReviewForm open={!!form} onClose={() => setForm(null)} init={form ?? {}} />
    </div>
  )
}
