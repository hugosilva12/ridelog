import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, Lock, Plus, Route, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { ChipsInput } from '@/components/entries/ChipsInput'
import { TIMEZONES } from '@/components/entries/constants'
import { ENTRY_ICON } from '@/components/map/entryIcons'
import { LocationPicker } from '@/components/map/LocationPicker'
import { Button, ButtonLink } from '@/components/ui/Button'
import { cn } from '@/components/ui/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { PhotoUploader } from '@/components/ui/PhotoUploader'
import { StarInput } from '@/components/ui/Stars'
import { clearDraft, loadDraft, useDraft } from '@/hooks/useDraft'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { nowTime, todayISO, tripDay } from '@/lib/format'
import { ENTRY_TYPE_LABEL, MOOD_OPTIONS, WEATHER_OPTIONS, moodLabel, weatherLabel } from '@/lib/labels'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'
import { ENTRY_TYPES, type EntryType } from '@/types'

const num = (s: string) => Number(s.trim().replace(',', '.'))
const makeSchema = () => {
  const optNum = (min = -Infinity) => z.string().refine((v) => v.trim() === '' || (!Number.isNaN(num(v)) && num(v) >= min), t('entries.vNumber'))
  return z.object({
    tripId: z.string().min(1, t('entries.vTrip')),
    title: z.string().trim().min(2, t('entries.vTitle')).max(100, t('entries.vTitleMax')),
    date: z.string().min(1, t('entries.vDate')),
    time: z.string().min(1, t('entries.vTime')),
    timezone: z.string().min(1),
    placeName: z.string().trim().min(1, t('entries.vPlace')),
    country: z.string().trim().min(1, t('entries.vCountry')),
    city: z.string().trim(),
    lat: z.string().refine((v) => v.trim() !== '' && !Number.isNaN(num(v)) && Math.abs(num(v)) <= 90, t('entries.vLat')),
    lng: z.string().refine((v) => v.trim() !== '' && !Number.isNaN(num(v)) && Math.abs(num(v)) <= 180, t('entries.vLng')),
    description: z.string().trim().max(5000, t('entries.vDescMax')),
    photos: z.array(z.string()).max(8),
    distanceKm: optNum(0),
    odometerKm: optNum(0),
    temperatureC: optNum(),
    weather: z.string(),
    mood: z.string(),
    tags: z.array(z.string()),
    rating: z.number().min(0).max(5),
    type: z.enum(ENTRY_TYPES),
    drivingMinutes: optNum(0),
    fuelLiters: optNum(0),
    share: z.boolean(),
  })
}
type Values = z.infer<ReturnType<typeof makeSchema>>
const optional = (s: string) => (s.trim() === '' ? undefined : num(s))

export default function EntryForm() {
  const { id } = useParams() // trip id (new) or entry id (edit) depending on route
  const entryRoute = useLocation().pathname.startsWith('/entries/')
  const { data, trips, entries } = useDb()
  const me = useMe()
  if (!me) return null

  const editing = entryRoute ? entries.get(id ?? '') : undefined
  if (entryRoute && (!editing || editing.authorId !== me.id))
    return <div className="p-8"><EmptyState icon={<Lock size={28} />} title={t('entries.noAccessTitle')} text={t('entries.noAccessText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>

  const myTrips = data.trips.filter((x) => x.authorId === me.id)
  const routeTrip = !entryRoute && id ? trips.get(id) : undefined
  if (!entryRoute && id && (!routeTrip || routeTrip.authorId !== me.id))
    return <div className="p-8"><EmptyState icon={<Lock size={28} />} title={t('trips.noAccessTitle')} text={t('entries.noAccessTrip')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>
  if (!editing && myTrips.length === 0)
    return <div className="p-8"><EmptyState icon={<Route size={28} />} title={t('entries.noTripTitle')} text={t('entries.noTripText')} action={<ButtonLink to="/trips/new" icon={<Plus size={18} />}>{t('trips.new')}</ButtonLink>} /></div>
  const fallbackTrip = routeTrip ?? myTrips.find((x) => x.status === 'ongoing') ?? myTrips.find((x) => x.status === 'planning') ?? myTrips[0]
  return <Inner key={editing?.id ?? routeTrip?.id ?? 'new'} entryId={editing?.id} defaultTripId={editing?.tripId ?? fallbackTrip.id} />
}

function Inner({ entryId, defaultTripId }: { entryId?: string; defaultTripId: string }) {
  const nav = useNavigate()
  const me = useMe()!
  const { data, trips, entries } = useDb()
  const editing = entryId ? entries.get(entryId) : undefined
  const myTrips = data.trips.filter((x) => x.authorId === me.id)
  const draftKey = entryId ? `entry-${entryId}` : `entry-new-${defaultTripId}`
  const [draft] = useState(() => (entryId ? null : loadDraft<Values>(draftKey)))
  const [recovered, setRecovered] = useState(!!draft)
  const [more, setMore] = useState(!!editing)
  const schema = useMemo(() => makeSchema(), [])
  const trip0 = trips.get(defaultTripId)!

  const base: Values = editing
    ? {
        tripId: editing.tripId, title: editing.title, date: editing.date, time: editing.time, timezone: editing.timezone, placeName: editing.placeName, country: editing.country, city: editing.city,
        lat: String(editing.lat), lng: String(editing.lng), description: editing.description, photos: editing.photos, distanceKm: String(editing.distanceKm || ''), odometerKm: editing.odometerKm != null ? String(editing.odometerKm) : '',
        temperatureC: editing.temperatureC != null ? String(editing.temperatureC) : '', weather: editing.weather, mood: editing.mood, tags: editing.tags, rating: editing.rating ?? 0, type: editing.type,
        drivingMinutes: editing.drivingMinutes != null ? String(editing.drivingMinutes) : '', fuelLiters: editing.fuelLiters != null ? String(editing.fuelLiters) : '', share: false,
      }
    : {
        tripId: defaultTripId, title: '', date: todayISO(), time: nowTime(), timezone: trip0.timezone || 'Europe/Lisbon', placeName: '', country: trip0.countries.at(-1) ?? '', city: '', lat: '', lng: '', description: '',
        photos: [], distanceKm: '', odometerKm: '', temperatureC: '', weather: '', mood: '', tags: [], rating: 0, type: 'paragem', drivingMinutes: '', fuelLiters: '', share: trip0.visibility === 'public',
      }
  const { register, control, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: draft ? { ...base, ...draft } : base })
  const v = useWatch({ control })
  useDraft(draftKey, v, !editing)

  const trip = trips.get(v.tripId ?? defaultTripId) ?? trip0
  const day = v.date ? tripDay(trip.startDate, v.date) : null
  const bike = data.motorcycles.find((m) => m.id === trip.motorcycleId)

  const onSubmit = handleSubmit((f) => {
    const t0 = trips.get(f.tripId)!
    const lat = num(f.lat), lng = num(f.lng)
    const payload = {
      tripId: f.tripId, title: f.title.trim(), date: f.date, time: f.time, timezone: f.timezone, placeName: f.placeName.trim(), country: f.country.trim(), city: f.city.trim() || f.placeName.trim(),
      lat, lng, description: f.description.trim(), photos: f.photos, distanceKm: optional(f.distanceKm) ?? 0, odometerKm: optional(f.odometerKm), temperatureC: optional(f.temperatureC),
      weather: f.weather, mood: f.mood, tags: f.tags, rating: f.rating || undefined, type: f.type, drivingMinutes: optional(f.drivingMinutes), fuelLiters: optional(f.fuelLiters),
    }
    const st = useDataStore.getState()
    if (editing) {
      st.updateEntry(editing.id, payload)
      toast(t('entries.updated'))
      nav(`/entries/${editing.id}`)
      return
    }
    const newId = st.addEntry({ ...payload, authorId: me.id })
    if (t0.status === 'ongoing') st.updateUser(me.id, { onTrip: true, currentLocation: { name: payload.city || payload.placeName, country: payload.country, lat, lng } })
    if (f.share) {
      const postId = st.addPost({
        authorId: me.id, tripId: f.tripId, entryId: newId, text: payload.description || payload.title, photos: payload.photos, placeName: payload.placeName, country: payload.country, lat, lng,
        localDateTime: `${f.date}T${f.time}`, timezone: f.timezone, tripDay: tripDay(t0.startDate, f.date), distanceKm: payload.distanceKm || undefined, tags: payload.tags,
      })
      st.simulateReactions(me.id, { type: 'post', id: postId })
    }
    clearDraft(draftKey)
    toast(t('entries.created'))
    nav(`/entries/${newId}`)
  })

  const remove = () => {
    if (!editing) return
    useUiStore.getState().askConfirm({
      title: t('entries.deleteTitle'), message: t('entries.deleteMsg'), confirmLabel: t('common.delete'),
      onConfirm: () => { useDataStore.getState().deleteEntry(editing.id); toast(t('entries.deleted'), 'info'); nav(`/trips/${editing.tripId}`) },
    })
  }

  const err = (k: keyof Values) => errors[k]?.message as string | undefined
  const sec = 'rounded-[2rem] bg-white p-5 shadow-card sm:p-7'

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <div className="eyebrow">{editing ? t('common.edit') : t('nav.logMoment')}</div>
      <h1 className="display-lg mt-1">{editing ? editing.title : t('entries.newTitle')}</h1>

      {recovered && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sand px-4 py-3 text-sm" role="status">
          <span><strong>{t('trips.draftRecovered')}</strong> {t('trips.draftRecoveredHint')}</span>
          <button type="button" className="font-semibold text-orange hover:underline" onClick={() => { clearDraft(draftKey); reset(base); setRecovered(false) }}>{t('trips.discard')}</button>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <section className={cn(sec, 'space-y-5')}>
          <Field label={t('entries.fTrip')} error={err('tripId')}>
            <Select {...register('tripId')}>{myTrips.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</Select>
          </Field>
          <Field label={t('entries.fTitle')} error={err('title')}><Input {...register('title')} placeholder={t('entries.fTitlePh')} autoFocus={!editing} /></Field>

          <div>
            <span className="mb-1.5 block text-sm font-semibold">{t('entries.fType')}</span>
            <Controller control={control} name="type" render={({ field }) => (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="radiogroup" aria-label={t('entries.fType')}>
                {ENTRY_TYPES.map((k: EntryType) => {
                  const Icon = ENTRY_ICON[k]
                  return (
                    <button key={k} type="button" role="radio" aria-checked={field.value === k} onClick={() => field.onChange(k)}
                      className={cn('flex h-14 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition active:scale-95', field.value === k ? 'bg-orange text-white shadow-[0_8px_20px_-8px_rgb(255_99_46/0.7)]' : 'bg-sand-light hover:bg-sand')}>
                      <Icon size={18} />{ENTRY_TYPE_LABEL[k]}
                    </button>
                  )
                })}
              </div>
            )} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label={t('entries.fDate')} error={err('date')}><Input type="date" {...register('date')} /></Field>
            <Field label={t('entries.fTime')} error={err('time')}><Input type="time" {...register('time')} /></Field>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-asphalt px-5 py-3 text-paper" aria-live="polite">
            <span className="font-display text-4xl font-bold leading-none text-orange">{day != null && day >= 1 ? t('trips.dayN', { n: day }) : '—'}</span>
            <span className="text-sm text-sand">{day != null && day < 1 ? t('entries.beforeStart') : t('entries.dayAuto')}{bike ? ` · ${bike.nickname || bike.model}` : ''}</span>
          </div>
        </section>

        <section className={cn(sec, 'space-y-5')}>
          <Field label={t('entries.fPlace')} error={err('placeName')}><Input {...register('placeName')} placeholder={t('entries.fPlacePh')} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('entries.fCountry')} error={err('country')}><Input {...register('country')} placeholder="Thailand" /></Field>
            <Field label={t('entries.fCity')} error={err('city')}><Input {...register('city')} placeholder="Chiang Mai" /></Field>
          </div>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">{t('entries.fLocation')}</span>
            <LocationPicker lat={v.lat ? num(v.lat) : undefined} lng={v.lng ? num(v.lng) : undefined}
              onChange={(la, ln) => { setValue('lat', String(la), { shouldValidate: true, shouldDirty: true }); setValue('lng', String(ln), { shouldValidate: true, shouldDirty: true }) }} />
            <div className="mt-3 grid grid-cols-2 gap-4">
              <Field label={t('entries.fLat')} error={err('lat')}><Input inputMode="decimal" {...register('lat')} placeholder="18.7883" /></Field>
              <Field label={t('entries.fLng')} error={err('lng')}><Input inputMode="decimal" {...register('lng')} placeholder="98.9853" /></Field>
            </div>
          </div>
        </section>

        <section className={cn(sec, 'space-y-5')}>
          <Field label={t('entries.fDesc')} error={err('description')}><Textarea rows={6} {...register('description')} placeholder={t('entries.fDescPh')} /></Field>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">{t('entries.fPhotos')} <span className="font-normal text-slate">({t('entries.upTo8')})</span></span>
            <Controller control={control} name="photos" render={({ field }) => <PhotoUploader value={field.value} onChange={field.onChange} max={8} />} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('entries.fDistance')} error={err('distanceKm')}><Input inputMode="decimal" {...register('distanceKm')} placeholder="0" /></Field>
            <Field label={t('entries.fOdometer')} error={err('odometerKm')}><Input inputMode="decimal" {...register('odometerKm')} placeholder="0" /></Field>
          </div>
        </section>

        <section className={sec}>
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="flex h-12 w-full items-center justify-between text-left text-lg font-bold">
            <span className="font-display text-2xl uppercase">{t('entries.moreDetails')}</span>
            <ChevronDown className={cn('transition', more && 'rotate-180')} />
          </button>
          {more && (
            <div className="mt-4 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('entries.fTimezone')}><Select {...register('timezone')}>{[...new Set([v.timezone ?? '', trip.timezone, ...TIMEZONES].filter(Boolean))].map((z) => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}</Select></Field>
                <Field label={t('entries.fTemperature')} error={err('temperatureC')}><Input inputMode="decimal" {...register('temperatureC')} placeholder="28" /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('entries.fWeather')}><Select {...register('weather')}><option value="">—</option>{WEATHER_OPTIONS.map((w) => <option key={w} value={w}>{weatherLabel(w)}</option>)}</Select></Field>
                <Field label={t('entries.fMood')}><Select {...register('mood')}><option value="">—</option>{MOOD_OPTIONS.map((m) => <option key={m} value={m}>{moodLabel(m)}</option>)}</Select></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('entries.fDriving')} error={err('drivingMinutes')}><Input inputMode="numeric" {...register('drivingMinutes')} placeholder="180" /></Field>
                <Field label={t('entries.fFuel')} error={err('fuelLiters')}><Input inputMode="decimal" {...register('fuelLiters')} placeholder="12" /></Field>
              </div>
              <div>
                <span className="mb-1.5 block text-sm font-semibold">{t('entries.fTags')}</span>
                <Controller control={control} name="tags" render={({ field }) => <ChipsInput prefix="#" value={field.value} onChange={field.onChange} placeholder={t('entries.fTagsPh')} />} />
              </div>
              <div>
                <span className="mb-1.5 block text-sm font-semibold">{t('entries.fRating')}</span>
                <Controller control={control} name="rating" render={({ field }) => <StarInput value={field.value} onChange={field.onChange} />} />
              </div>
            </div>
          )}
        </section>

        {!editing && (
          <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-3xl bg-sand-light px-5 py-3">
            <input type="checkbox" className="h-5 w-5 accent-orange" {...register('share')} />
            <span><span className="block font-semibold">{t('entries.share')}</span><span className="block text-xs text-slate">{t('entries.shareHint')}</span></span>
          </label>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" size="lg" className="flex-1 sm:flex-none" disabled={isSubmitting}>{editing ? t('trips.saveChanges') : t('entries.save')}</Button>
          <Button type="button" variant="ghost" size="lg" onClick={() => nav(-1)}>{t('common.cancel')}</Button>
          {editing && <Button type="button" variant="ghost" className="ml-auto text-red-600 hover:bg-red-50" icon={<Trash2 size={16} />} onClick={remove}>{t('entries.deleteEntry')}</Button>}
        </div>
      </form>
    </div>
  )
}
