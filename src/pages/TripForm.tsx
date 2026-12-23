import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { ChipsInput } from '@/components/entries/ChipsInput'
import { COUNTRY_SUGGESTIONS, TIMEZONES } from '@/components/entries/constants'
import { Segmented } from '@/components/trips/Segmented'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { PhotoUploader } from '@/components/ui/PhotoUploader'
import { clearDraft, loadDraft, useDraft } from '@/hooks/useDraft'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { todayISO } from '@/lib/format'
import { STATUS_LABEL, TRIP_TYPE_LABEL } from '@/lib/labels'
import { photo } from '@/lib/photos'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'
import type { TripStatus, TripType } from '@/types'

const makeSchema = () =>
  z
    .object({
      title: z.string().trim().min(3, t('trips.vTitleMin')).max(80, t('trips.vTitleMax')),
      description: z.string().trim().max(2000, t('trips.vDescMax')),
      cover: z.array(z.string()),
      startDate: z.string().min(1, t('trips.vStart')),
      endDate: z.string(),
      motorcycleId: z.string(),
      countries: z.array(z.string()),
      startPlace: z.string().trim().min(1, t('trips.vStartPlace')),
      plannedDestination: z.string().trim(),
      visibility: z.enum(['public', 'private']),
      status: z.enum(['planning', 'ongoing', 'completed']),
      tripType: z.enum(['aventura', 'estrada', 'off-road', 'touring', 'urbano']),
      timezone: z.string().min(1),
    })
    .refine((v) => !v.endDate || !v.startDate || v.endDate >= v.startDate, { path: ['endDate'], message: t('trips.vEnd') })
type Values = z.infer<ReturnType<typeof makeSchema>>

export default function TripForm() {
  const { id } = useParams()
  const me = useMe()
  const { trips } = useDb()
  const existing = id ? trips.get(id) : undefined
  if (id && (!existing || existing.authorId !== me?.id))
    return <div className="p-8"><EmptyState icon={<Lock size={28} />} title={t('trips.noAccessTitle')} text={t('trips.noAccessText')} action={<ButtonLink to="/trips">{t('trips.seeTrips')}</ButtonLink>} /></div>
  if (!me) return null
  return <Inner key={id ?? 'new'} tripId={id} meId={me.id} />
}

function Inner({ tripId, meId }: { tripId?: string; meId: string }) {
  const nav = useNavigate()
  const { addTrip, updateTrip, deleteTrip } = useDataStore.getState()
  const { data, trips } = useDb()
  const existing = tripId ? trips.get(tripId) : undefined
  const bikes = data.motorcycles.filter((m) => m.ownerId === meId)
  const me = data.users.find((u) => u.id === meId)
  const draftKey = tripId ? `trip-${tripId}` : 'trip-new'
  const [draft] = useState(() => (tripId ? null : loadDraft<Values>(draftKey)))
  const [recovered, setRecovered] = useState(!!draft)
  const schema = useMemo(() => makeSchema(), [])

  const base: Values = existing
    ? { ...existing, endDate: existing.endDate ?? '', cover: existing.cover ? [existing.cover] : [] }
    : { title: '', description: '', cover: [], startDate: todayISO(), endDate: '', motorcycleId: me?.mainMotorcycleId ?? bikes[0]?.id ?? '', countries: [], startPlace: me?.originCity ?? '', plannedDestination: '', visibility: 'public', status: 'planning', tripType: 'aventura', timezone: 'Europe/Lisbon' }
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: draft ? { ...base, ...draft } : base })
  const values = useWatch({ control })
  useDraft(draftKey, values, !existing)

  const onSubmit = handleSubmit((v) => {
    const payload = { ...v, endDate: v.endDate || undefined, cover: v.cover[0] ?? photo('hero', 1), title: v.title.trim(), description: v.description.trim() }
    if (existing) {
      updateTrip(existing.id, payload)
      toast(t('trips.updated'))
      nav(`/trips/${existing.id}`)
    } else {
      const newId = addTrip({ ...payload, authorId: meId })
      clearDraft(draftKey)
      toast(t('trips.created'))
      nav(`/trips/${newId}`)
    }
  })

  const remove = () => {
    if (!existing) return
    useUiStore.getState().askConfirm({
      title: t('trips.deleteTitle'), message: t('trips.deleteMsg'), confirmLabel: t('common.delete'),
      onConfirm: () => { deleteTrip(existing.id); toast(t('trips.deleted'), 'info'); nav('/trips') },
    })
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <div className="eyebrow">{existing ? t('common.edit') : t('trips.newAdventure')}</div>
      <h1 className="display-lg mt-1">{existing ? existing.title : t('trips.newTitle')}</h1>

      {recovered && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sand px-4 py-3 text-sm" role="status">
          <span><strong>{t('trips.draftRecovered')}</strong> {t('trips.draftRecoveredHint')}</span>
          <button type="button" className="font-semibold text-orange hover:underline" onClick={() => { clearDraft(draftKey); reset(base); setRecovered(false) }}>{t('trips.discard')}</button>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-6">
        <Field label={t('trips.fName')} error={errors.title?.message}><Input {...register('title')} placeholder={t('trips.fNamePh')} autoFocus={!existing} /></Field>
        <Field label={t('trips.fDesc')} error={errors.description?.message}><Textarea {...register('description')} placeholder={t('trips.fDescPh')} /></Field>

        <div>
          <span className="mb-1.5 block text-sm font-semibold">{t('trips.fCover')}</span>
          <Controller control={control} name="cover" render={({ field }) => <PhotoUploader single value={field.value} onChange={field.onChange} />} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('trips.fStart')} error={errors.startDate?.message}><Input type="date" {...register('startDate')} /></Field>
          <Field label={t('trips.fEnd')} error={errors.endDate?.message}><Input type="date" {...register('endDate')} /></Field>
        </div>

        <Field label={t('trips.fBike')}>
          <Select {...register('motorcycleId')}>
            <option value="">{t('trips.noBike')}</option>
            {bikes.map((m) => <option key={m.id} value={m.id}>{m.nickname ? `${m.nickname} · ` : ''}{m.brand} {m.model}</option>)}
          </Select>
          {bikes.length === 0 && <span className="mt-1 block text-xs text-slate">{t('trips.noBikesYet')} <Link to="/garage" className="font-semibold text-orange hover:underline">{t('trips.addInGarage')}</Link></span>}
        </Field>

        <div>
          <span className="mb-1.5 block text-sm font-semibold">{t('trips.fCountries')}</span>
          <Controller control={control} name="countries" render={({ field }) => <ChipsInput value={field.value} onChange={field.onChange} suggestions={COUNTRY_SUGGESTIONS} placeholder={t('trips.countriesPh')} />} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('trips.fStartPlace')} error={errors.startPlace?.message}><Input {...register('startPlace')} placeholder={t('trips.fStartPlacePh')} /></Field>
          <Field label={t('trips.fDest')}><Input {...register('plannedDestination')} placeholder={t('trips.fDestPh')} /></Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('trips.fType')}>
            <Select {...register('tripType')}>{(Object.keys(TRIP_TYPE_LABEL) as TripType[]).map((k) => <option key={k} value={k}>{TRIP_TYPE_LABEL[k]}</option>)}</Select>
          </Field>
          <Field label={t('trips.fTimezone')}>
            <Select {...register('timezone')}>{[...new Set([base.timezone, ...TIMEZONES])].map((z) => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}</Select>
          </Field>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-semibold">{t('trips.fStatus')}</span>
          <Controller control={control} name="status" render={({ field }) => (
            <Segmented label={t('trips.fStatus')} value={field.value} onChange={field.onChange} options={(Object.keys(STATUS_LABEL) as TripStatus[]).map((s) => ({ id: s, label: STATUS_LABEL[s] }))} />
          )} />
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-semibold">{t('trips.fVisibility')}</span>
          <Controller control={control} name="visibility" render={({ field }) => (
            <Segmented label={t('trips.fVisibility')} value={field.value} onChange={field.onChange} options={[{ id: 'public', label: t('trips.public') }, { id: 'private', label: t('trips.private') }]} />
          )} />
          <p className="mt-1 text-xs text-slate">{t('trips.privateHint')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" size="lg" disabled={isSubmitting}>{existing ? t('trips.saveChanges') : t('trips.create')}</Button>
          <Button type="button" variant="ghost" size="lg" onClick={() => nav(existing ? `/trips/${existing.id}` : '/trips')}>{t('common.cancel')}</Button>
          {existing && <Button type="button" variant="ghost" className="ml-auto text-red-600 hover:bg-red-50" icon={<Trash2 size={16} />} onClick={remove}>{t('trips.deleteTrip')}</Button>}
        </div>
      </form>
    </div>
  )
}
