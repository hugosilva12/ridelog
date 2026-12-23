import { zodResolver } from '@hookform/resolvers/zod'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { z } from 'zod'
import { LocationPicker } from '@/components/map/LocationPicker'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { PhotoUploader } from '@/components/ui/PhotoUploader'
import { StarInput } from '@/components/ui/Stars'
import { cn } from '@/components/ui/cn'
import { useDb, useMe } from '@/hooks/useDb'
import { todayISO } from '@/lib/format'
import { t } from '@/i18n'
import { PLACE_CATEGORY_LABEL } from '@/lib/labels'
import { ENTRY_TO_PLACE_CATEGORY, findMatchingPlace, hasRoadFeatures } from '@/services/reviews'
import { useDataStore } from '@/stores/dataStore'
import { toast } from '@/stores/uiStore'
import { PLACE_CATEGORIES, type Place, type PlaceCategory, type Review } from '@/types'

const makeSchema = () => z
  .object({
    mode: z.enum(['existing', 'new']),
    placeId: z.string(),
    pName: z.string(), pCategory: z.enum(PLACE_CATEGORIES), pCountry: z.string(), pCity: z.string(),
    pLat: z.number().optional(), pLng: z.number().optional(), pDesc: z.string(), pPhotos: z.array(z.string()),
    rating: z.number().min(1, t('reviews.err.rating')).max(5),
    title: z.string().trim().min(3, t('reviews.err.title')).max(100),
    comment: z.string().max(2000),
    photos: z.array(z.string()),
    visitDate: z.string().min(1, t('reviews.err.date')),
    priceLevel: z.number().int().min(1).max(4),
    recommended: z.boolean(), bikerFriendly: z.boolean(),
    secureParking: z.boolean(), pavedAccess: z.boolean(), offroadAccess: z.boolean(), gearSpace: z.boolean(),
    roadQuality: z.number().min(0).max(5), difficulty: z.number().min(0).max(5), scenic: z.number().min(0).max(5),
  })
  .superRefine((v, ctx) => {
    if (v.mode === 'existing') {
      if (!v.placeId) ctx.addIssue({ code: 'custom', path: ['placeId'], message: t('reviews.err.place') })
      return
    }
    if (v.pName.trim().length < 2) ctx.addIssue({ code: 'custom', path: ['pName'], message: t('reviews.err.placeName') })
    if (!v.pCountry.trim()) ctx.addIssue({ code: 'custom', path: ['pCountry'], message: t('reviews.err.country') })
    if (!v.pCity.trim()) ctx.addIssue({ code: 'custom', path: ['pCity'], message: t('reviews.err.city') })
    if (v.pLat == null || v.pLng == null) ctx.addIssue({ code: 'custom', path: ['pLat'], message: t('reviews.err.location') })
  })
type Values = z.infer<ReturnType<typeof makeSchema>>

export interface ReviewFormInit { placeId?: string; entryId?: string; review?: Review }

function buildDefaults(data: ReturnType<typeof useDb>['data'], init: ReviewFormInit): Values {
  const base: Values = {
    mode: 'existing', placeId: init.placeId ?? '', pName: '', pCategory: 'restaurante', pCountry: '', pCity: '', pLat: undefined, pLng: undefined, pDesc: '', pPhotos: [],
    rating: 0, title: '', comment: '', photos: [], visitDate: todayISO(), priceLevel: 2, recommended: true, bikerFriendly: true,
    secureParking: false, pavedAccess: true, offroadAccess: false, gearSpace: false, roadQuality: 0, difficulty: 0, scenic: 0,
  }
  if (init.review) {
    const r = init.review
    return { ...base, placeId: r.placeId, rating: r.rating, title: r.title, comment: r.comment, photos: r.photos, visitDate: r.visitDate, priceLevel: r.priceLevel,
      recommended: r.recommended, bikerFriendly: r.bikerFriendly, secureParking: r.features.secureParking, pavedAccess: r.features.pavedAccess,
      offroadAccess: r.features.offroadAccess, gearSpace: r.features.gearSpace, roadQuality: r.features.roadQuality ?? 0, difficulty: r.features.difficulty ?? 0, scenic: r.features.scenic ?? 0 }
  }
  const e = init.entryId ? data.tripEntries.find((x) => x.id === init.entryId) : undefined
  if (!e) return base
  const match = findMatchingPlace(data.places, { name: e.placeName, city: e.city, lat: e.lat, lng: e.lng })
  const common = { ...base, visitDate: e.date, photos: e.photos, title: '', comment: '' }
  if (match) return { ...common, placeId: match.id }
  return { ...common, mode: 'new', pName: e.placeName, pCategory: ENTRY_TO_PLACE_CATEGORY[e.type] ?? 'ponto-interesse', pCountry: e.country, pCity: e.city, pLat: e.lat, pLng: e.lng, pDesc: e.description, pPhotos: e.photos.slice(0, 1) }
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-left text-sm font-medium ring-1 ring-asphalt/10">
      {label}
      <span className={cn('relative h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-forest' : 'bg-asphalt/20')}>
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[1.375rem]' : 'left-0.5')} />
      </span>
    </button>
  )
}

function Scale({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1.5 text-sm font-semibold">{label}</div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-pressed={value === n} onClick={() => onChange(value === n ? 0 : n)} className={cn('h-10 w-10 rounded-full text-sm font-bold transition', value === n ? 'bg-asphalt text-paper' : 'bg-white ring-1 ring-asphalt/15 hover:ring-asphalt')}>{n}</button>
        ))}
      </div>
    </div>
  )
}

function Body({ init, onClose, onSaved }: { init: ReviewFormInit; onClose: () => void; onSaved?: (placeId: string) => void }) {
  const { data } = useDb()
  const me = useMe()
  const addPlace = useDataStore((s) => s.addPlace)
  const addReview = useDataStore((s) => s.addReview)
  const updateReview = useDataStore((s) => s.updateReview)
  const editing = !!init.review
  const defaults = useMemo(() => buildDefaults(data, init), []) // eslint-disable-line react-hooks/exhaustive-deps
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(useMemo(makeSchema, [])) as Resolver<Values>, defaultValues: defaults })
  const v = watch()
  const [q, setQ] = useState('')
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setValue(k, val as never, { shouldValidate: true, shouldDirty: true })

  const selected = data.places.find((p) => p.id === v.placeId)
  const category: PlaceCategory = v.mode === 'existing' ? selected?.category ?? 'restaurante' : v.pCategory
  const matches = useMemo(() => {
    const n = q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
    const list = data.places.filter((p) => !n || `${p.name} ${p.city} ${p.country}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(n))
    return list.slice(0, 6)
  }, [q, data.places])

  const submit = handleSubmit((val) => {
    if (!me) return toast(t('reviews.form.loginNeeded'), 'error')
    let placeId = val.placeId
    if (val.mode === 'new') {
      const dup = findMatchingPlace(data.places, { name: val.pName, city: val.pCity, lat: val.pLat, lng: val.pLng })
      placeId = dup?.id ?? addPlace({
        name: val.pName.trim(), category: val.pCategory, country: val.pCountry.trim(), city: val.pCity.trim(), lat: val.pLat!, lng: val.pLng!,
        description: val.pDesc.trim(), photos: val.pPhotos.length ? val.pPhotos : val.photos.slice(0, 1),
      } satisfies Omit<Place, 'id'>)
    }
    const road = hasRoadFeatures(category)
    const payload = {
      rating: val.rating, title: val.title.trim(), comment: val.comment.trim(), photos: val.photos, visitDate: val.visitDate,
      priceLevel: val.priceLevel as 1 | 2 | 3 | 4, recommended: val.recommended, bikerFriendly: val.bikerFriendly,
      features: {
        secureParking: val.secureParking, pavedAccess: val.pavedAccess, offroadAccess: val.offroadAccess, gearSpace: val.gearSpace,
        ...(road ? { roadQuality: val.roadQuality || undefined, difficulty: val.difficulty || undefined, scenic: val.scenic || undefined } : {}),
      },
    }
    if (init.review) updateReview(init.review.id, payload)
    else addReview({ ...payload, placeId, authorId: me.id, tripEntryId: init.entryId })
    toast(editing ? t('reviews.form.updated') : t('reviews.form.published'))
    onSaved?.(placeId)
    onClose()
  })

  return (
    <form onSubmit={submit} className="space-y-6 pt-2" noValidate>
      {/* Place */}
      <section className="space-y-3">
        <h3 className="eyebrow text-sm">{t('reviews.form.place')}</h3>
        {editing ? (
          <p className="rounded-2xl bg-sand-light px-4 py-3 text-sm font-semibold">{selected?.name}</p>
        ) : (
          <>
            <div className="flex gap-2">
              {(['existing', 'new'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={v.mode === m} onClick={() => set('mode', m)} className={cn('flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition', v.mode === m ? 'bg-asphalt text-paper' : 'bg-sand-light hover:bg-sand')}>
                  {m === 'existing' ? t('reviews.form.existing') : t('reviews.form.new')}
                </button>
              ))}
            </div>
            {v.mode === 'existing' ? (
              <div>
                <div className="relative">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate" />
                  <Input aria-label={t('reviews.form.searchPlace')} placeholder={t('reviews.form.searchPlaceHint')} className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} />
                </div>
                <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto">
                  {matches.map((p) => (
                    <li key={p.id}>
                      <button type="button" aria-pressed={v.placeId === p.id} onClick={() => set('placeId', p.id)} className={cn('w-full rounded-2xl px-4 py-2.5 text-left text-sm transition', v.placeId === p.id ? 'bg-forest text-paper' : 'bg-white ring-1 ring-asphalt/10 hover:ring-asphalt')}>
                        <b>{p.name}</b> <span className="opacity-70">· {PLACE_CATEGORY_LABEL[p.category]} · {p.city}, {p.country}</span>
                      </button>
                    </li>
                  ))}
                  {!matches.length && <li className="px-2 py-3 text-sm text-slate">{t('reviews.form.noMatch')}</li>}
                </ul>
                {errors.placeId && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.placeId.message}</p>}
              </div>
            ) : (
              <div className="space-y-3 rounded-3xl bg-sand-light/60 p-4">
                <Field label={t('reviews.form.placeName')} error={errors.pName?.message}><Input placeholder={t('reviews.form.placeNameEx')} {...register('pName')} /></Field>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label={t('reviews.form.category')}><Select {...register('pCategory')}>{PLACE_CATEGORIES.map((c) => <option key={c} value={c}>{PLACE_CATEGORY_LABEL[c]}</option>)}</Select></Field>
                  <Field label={t('reviews.form.country')} error={errors.pCountry?.message}><Input placeholder={t('reviews.form.countryEx')} {...register('pCountry')} /></Field>
                  <Field label={t('reviews.form.city')} error={errors.pCity?.message}><Input placeholder={t('reviews.form.cityEx')} {...register('pCity')} /></Field>
                </div>
                <div>
                  <div className="mb-1.5 text-sm font-semibold">{t('reviews.form.location')}</div>
                  <LocationPicker lat={v.pLat} lng={v.pLng} onChange={(la, ln) => { set('pLat', la); set('pLng', ln) }} />
                  {errors.pLat && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.pLat.message}</p>}
                </div>
                <Field label={t('reviews.form.description')}><Textarea rows={2} placeholder={t('reviews.form.descriptionHint')} {...register('pDesc')} /></Field>
                <div><div className="mb-1.5 text-sm font-semibold">{t('reviews.form.placePhoto')}</div><PhotoUploader single value={v.pPhotos} onChange={(p) => set('pPhotos', p)} /></div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Review */}
      <section className="space-y-4">
        <h3 className="eyebrow text-sm">{t('reviews.form.review')}</h3>
        <div>
          <StarInput value={v.rating} onChange={(n) => set('rating', n)} size={36} />
          {errors.rating && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.rating.message}</p>}
        </div>
        <Field label={t('reviews.form.title')} error={errors.title?.message}><Input placeholder={t('reviews.form.titleHint')} {...register('title')} /></Field>
        <Field label={t('reviews.form.comment')}><Textarea rows={5} placeholder={t('reviews.form.commentHint')} {...register('comment')} /></Field>
        <div><div className="mb-1.5 text-sm font-semibold">{t('reviews.form.photos')}</div><PhotoUploader value={v.photos} onChange={(p) => set('photos', p)} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('reviews.form.visitDate')} error={errors.visitDate?.message}><Input type="date" max={todayISO()} {...register('visitDate')} /></Field>
          <div>
            <div className="mb-1.5 text-sm font-semibold">{t('reviews.form.price')}</div>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <button key={n} type="button" aria-pressed={v.priceLevel === n} aria-label={t('reviews.form.priceN', { n })} onClick={() => set('priceLevel', n)} className={cn('h-11 flex-1 rounded-full text-sm font-bold transition', v.priceLevel === n ? 'bg-asphalt text-paper' : 'bg-white ring-1 ring-asphalt/15 hover:ring-asphalt')}>{'€'.repeat(n)}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Switch label={t('reviews.form.recommend')} checked={v.recommended} onChange={(b) => set('recommended', b)} />
          <Switch label={t('reviews.form.bikerFriendly')} checked={v.bikerFriendly} onChange={(b) => set('bikerFriendly', b)} />
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="eyebrow text-sm">{t('reviews.form.biker')}</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <Switch label={t('reviews.f.parking')} checked={v.secureParking} onChange={(b) => set('secureParking', b)} />
          <Switch label={t('reviews.f.paved')} checked={v.pavedAccess} onChange={(b) => set('pavedAccess', b)} />
          <Switch label={t('reviews.f.offroad')} checked={v.offroadAccess} onChange={(b) => set('offroadAccess', b)} />
          <Switch label={t('reviews.f.gear')} checked={v.gearSpace} onChange={(b) => set('gearSpace', b)} />
        </div>
        {hasRoadFeatures(category) && (
          <div className="grid gap-4 rounded-3xl bg-sand-light/60 p-4 sm:grid-cols-3">
            <Scale label={t('reviews.f.roadQuality')} value={v.roadQuality} onChange={(n) => set('roadQuality', n)} />
            <Scale label={t('reviews.f.difficultyFull')} value={v.difficulty} onChange={(n) => set('difficulty', n)} />
            <Scale label={t('reviews.f.scenicFull')} value={v.scenic} onChange={(n) => set('scenic', n)} />
          </div>
        )}
      </section>

      <div className="sticky bottom-0 -mx-6 flex justify-end gap-3 border-t border-asphalt/10 bg-paper px-6 py-4">
        <Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
        <Button type="submit" disabled={isSubmitting}>{editing ? t('reviews.form.saveChanges') : t('reviews.form.publish')}</Button>
      </div>
    </form>
  )
}

/** Large modal to write or edit a review (optionally creating a new place). */
export function ReviewForm({ open, onClose, init = {}, onSaved }: { open: boolean; onClose: () => void; init?: ReviewFormInit; onSaved?: (placeId: string) => void }) {
  return (
    <Modal open={open} onClose={onClose} title={init.review ? t('reviews.edit') : t('reviews.write')} wide>
      {open && <Body init={init} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  )
}
