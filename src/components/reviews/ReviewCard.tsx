import { ParkingCircle, Pencil, Route, Backpack, ThumbsUp, Trash2, Mountain, Bike, Check, X, ThumbsDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Carousel } from '@/components/ui/Carousel'
import { Chip } from '@/components/ui/Chip'
import { Stars } from '@/components/ui/Stars'
import { cn } from '@/components/ui/cn'
import { useDb, useMe } from '@/hooks/useDb'
import { fmtDate, fmtRelative } from '@/lib/format'
import { t } from '@/i18n'
import { PLACE_CATEGORY_LABEL } from '@/lib/labels'
import { priceLabel } from '@/services/reviews'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'
import type { Review } from '@/types'

function Feature({ on, icon, label }: { on: boolean; icon: React.ReactNode; label: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium', on ? 'bg-forest/10 text-forest' : 'bg-asphalt/5 text-slate line-through decoration-slate/40')} title={on ? label : t('reviews.without', { x: label })}>
      {icon}{label}
    </span>
  )
}

export function ReviewCard({ review, showPlace, onEdit }: { review: Review; showPlace?: boolean; onEdit?: (r: Review) => void }) {
  const { users, places } = useDb()
  const me = useMe()
  const toggleHelpful = useDataStore((s) => s.toggleHelpful)
  const deleteReview = useDataStore((s) => s.deleteReview)
  const author = users.get(review.authorId)
  const place = places.get(review.placeId)
  const mine = me?.id === review.authorId
  const helped = !!me && review.helpfulBy.includes(me.id)
  const f = review.features

  const remove = () =>
    useUiStore.getState().askConfirm({
      title: t('reviews.deleteTitle'), message: t('reviews.deleteMsg'), confirmLabel: t('common.delete'),
      onConfirm: () => { deleteReview(review.id); toast(t('reviews.deleted')) },
    })

  return (
    <article className="card overflow-hidden rounded-[2rem] bg-white shadow-card">
      {review.photos.length > 0 && <Carousel photos={review.photos} alt={review.title} aspect="aspect-[16/9]" />}
      <div className="p-5 sm:p-6">
        {showPlace && place && (
          <Link to={`/places/${place.id}`} className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-orange hover:underline">
            {place.name} <span className="font-normal text-slate">· {PLACE_CATEGORY_LABEL[place.category]} · {place.city}, {place.country}</span>
          </Link>
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {author && <Avatar src={author.avatar} name={author.name} size="sm" />}
            <div className="text-sm">
              <Link to={author ? `/profile/${author.username}` : '#'} className="font-semibold hover:underline">{author?.name ?? t('reviews.unknownUser')}</Link>
              <div className="text-xs text-slate">{t('reviews.visited', { date: fmtDate(review.visitDate) })} · {fmtRelative(review.createdAt)}</div>
            </div>
          </div>
          {mine && (
            <div className="flex shrink-0 gap-1">
              {onEdit && <button aria-label={t('reviews.editAria')} title={t('common.edit')} onClick={() => onEdit(review)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-asphalt/5"><Pencil size={16} /></button>}
              <button aria-label={t('reviews.deleteAria')} title={t('common.delete')} onClick={remove} className="grid h-9 w-9 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Stars value={review.rating} size={18} />
          <span className="font-display text-xl font-bold">{review.rating.toFixed(1)}</span>
          <span className="rounded-full bg-sand-light px-2.5 py-0.5 text-xs font-semibold" title={t('reviews.priceLevel')}>{priceLabel(review.priceLevel)}<span className="text-asphalt/25">{'€'.repeat(4 - review.priceLevel)}</span></span>
        </div>
        <h3 className="mt-3 text-3xl font-bold leading-none">{review.title}</h3>
        {review.comment && <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-asphalt/85">{review.comment}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip className={review.recommended ? '!bg-forest !text-paper' : '!bg-red-50 !text-red-700'}>{review.recommended ? <Check size={14} /> : <ThumbsDown size={14} />}{review.recommended ? t('reviews.recommends') : t('reviews.notRecommends')}</Chip>
          <Chip className={review.bikerFriendly ? '!bg-orange/15 !text-orange' : ''}>{review.bikerFriendly ? <Bike size={14} /> : <X size={14} />}{review.bikerFriendly ? t('reviews.bikerFriendly') : t('reviews.notBikerFriendly')}</Chip>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Feature on={f.secureParking} icon={<ParkingCircle size={14} />} label={t('reviews.f.parking')} />
          <Feature on={f.pavedAccess} icon={<Route size={14} />} label={t('reviews.f.paved')} />
          <Feature on={f.offroadAccess} icon={<Mountain size={14} />} label={t('reviews.f.offroad')} />
          <Feature on={f.gearSpace} icon={<Backpack size={14} />} label={t('reviews.f.gear')} />
        </div>
        {(f.roadQuality || f.difficulty || f.scenic) ? (
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate">
            {f.roadQuality ? <span>{t('reviews.f.roadQuality')} <b className="text-asphalt">{f.roadQuality}/5</b></span> : null}
            {f.difficulty ? <span>{t('reviews.f.difficulty')} <b className="text-asphalt">{f.difficulty}/5</b></span> : null}
            {f.scenic ? <span>{t('reviews.f.scenic')} <b className="text-asphalt">{f.scenic}/5</b></span> : null}
          </div>
        ) : null}
        <div className="mt-5 border-t border-asphalt/10 pt-4">
          <button
            aria-pressed={helped}
            onClick={() => (me ? toggleHelpful(review.id, me.id) : toast(t('reviews.helpfulLogin'), 'info'))}
            className={cn('inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition', helped ? 'border-orange bg-orange/10 text-orange' : 'border-asphalt/15 hover:border-asphalt')}
          >
            <ThumbsUp size={16} className={helped ? 'fill-orange' : ''} /> {t('reviews.helpful', { n: review.helpfulBy.length })}
          </button>
        </div>
      </div>
    </article>
  )
}
