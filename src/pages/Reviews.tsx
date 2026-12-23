import { PenLine, Search, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ReviewCard } from '@/components/reviews/ReviewCard'
import { ReviewForm, type ReviewFormInit } from '@/components/reviews/ReviewForm'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input, Select } from '@/components/ui/Field'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { PLACE_CATEGORY_LABEL } from '@/lib/labels'
import { filterReviews, sortReviews, type ReviewSort } from '@/services/reviews'
import { PLACE_CATEGORIES, type PlaceCategory, type Review } from '@/types'

export default function Reviews() {
  const { data, places, users } = useDb()
  const me = useMe()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<ReviewSort>('recent')
  const [mine, setMine] = useState(false)
  // Form opens from the URL (?new=1 / ?entry= / ?place=) or from the button.
  const urlOpen = params.get('new') === '1' || !!params.get('entry') || !!params.get('place')
  const [dismissed, setDismissed] = useState(false)
  const [manual, setManual] = useState<ReviewFormInit | null>(null)
  const init: ReviewFormInit | null = manual ?? (urlOpen && !dismissed ? { entryId: params.get('entry') ?? undefined, placeId: params.get('place') ?? undefined } : null)
  const close = () => { setManual(null); setDismissed(true); if (urlOpen) nav('/reviews', { replace: true }) }
  const openNew = () => { setDismissed(false); setManual({}) }

  const list = useMemo(() => {
    const filtered = filterReviews(data.reviews, places, (id) => users.get(id)?.name ?? '', { category, query, mineOnly: mine, userId: me?.id })
    return sortReviews(filtered, sort)
  }, [data.reviews, places, users, category, query, mine, sort, me?.id])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t('reviews.eyebrow')}</p>
          <h1 className="display-lg">{t('reviews.title')}</h1>
          <p className="mt-2 max-w-xl text-slate">{t('reviews.intro')}</p>
        </div>
        <Button size="lg" icon={<PenLine size={18} />} onClick={openNew}>{t('reviews.write')}</Button>
      </header>

      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate" />
            <Input aria-label={t('reviews.searchAria')} placeholder={t('reviews.search')} className="pl-11" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Select aria-label={t('reviews.sort')} className="sm:w-52" value={sort} onChange={(e) => setSort(e.target.value as ReviewSort)}>
            <option value="recent">{t('reviews.sort.recent')}</option><option value="helpful">{t('reviews.sort.helpful')}</option><option value="best">{t('reviews.sort.best')}</option>
          </Select>
        </div>
        <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip active={category === 'all'} onClick={() => setCategory('all')}>{t('reviews.all')}</Chip>
          {PLACE_CATEGORIES.map((c) => <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{PLACE_CATEGORY_LABEL[c]}</Chip>)}
          {me && <Chip active={mine} onClick={() => setMine(!mine)} className="ml-auto"><Star size={14} />{t('reviews.mine')}</Chip>}
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {list.map((r) => <ReviewCard key={r.id} review={r} showPlace onEdit={(rv: Review) => { setDismissed(false); setManual({ review: rv }) }} />)}
      </div>
      {!list.length && (
        <div className="mt-10">
          <EmptyState icon={<Star size={28} />} title={t('reviews.emptyTitle')} text={t('reviews.emptyText')} action={<Button onClick={openNew}>{t('reviews.write')}</Button>} />
        </div>
      )}
      <ReviewForm open={!!init} onClose={close} init={init ?? {}} />
    </div>
  )
}
