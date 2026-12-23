import { t } from '@/i18n'
import { ImagePlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { LocationPicker } from '@/components/map/LocationPicker'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { PhotoUploader } from '@/components/ui/PhotoUploader'
import { clearDraft, loadDraft, useDraft } from '@/hooks/useDraft'
import { useMe } from '@/hooks/useDb'
import { tripDay } from '@/lib/format'
import { parseTags } from '@/services/feed'
import { useDataStore } from '@/stores/dataStore'
import { toast } from '@/stores/uiStore'

interface Form { text: string; photos: string[]; placeName: string; country: string; lat?: number; lng?: number; tripId: string; tags: string; distance: string }
const empty: Form = { text: '', photos: [], placeName: '', country: '', tripId: '', tags: '', distance: '' }
const KEY = 'post'

const localNow = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, dt: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }
}

export function ComposerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const me = useMe()
  const trips = useDataStore((s) => s.data.trips)
  const addPost = useDataStore((s) => s.addPost)
  const simulate = useDataStore((s) => s.simulateReactions)
  const [f, setF] = useState<Form>(() => ({ ...empty, ...loadDraft<Form>(KEY) }))
  const [map, setMap] = useState(false)
  useDraft(KEY, f, open)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }))
  const myTrips = useMemo(() => trips.filter((t) => t.authorId === me?.id), [trips, me?.id])
  useEffect(() => { if (open && f.tripId && !myTrips.some((t) => t.id === f.tripId)) setF((p) => ({ ...p, tripId: '' })) }, [open, f.tripId, myTrips])

  const valid = f.text.trim().length > 0 || f.photos.length > 0
  const submit = () => {
    if (!me || !valid) return
    const { date, dt } = localNow()
    const trip = myTrips.find((t) => t.id === f.tripId)
    const km = parseFloat(f.distance.replace(',', '.'))
    const id = addPost({
      authorId: me.id, tripId: trip?.id, text: f.text.trim(), photos: f.photos, placeName: f.placeName.trim(), country: f.country.trim(),
      lat: f.lat, lng: f.lng, localDateTime: dt, timezone: trip?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      tripDay: trip ? tripDay(trip.startDate, date) : undefined, distanceKm: Number.isFinite(km) && km > 0 ? km : undefined, tags: parseTags(f.tags),
    })
    simulate(me.id, { type: 'post', id })
    clearDraft(KEY); setF(empty); onClose(); toast(t('post.created'))
  }

  return (
    <Modal open={open} onClose={onClose} title={t('post.compose')} wide>
      <div className="space-y-4">
        <Textarea value={f.text} onChange={(e) => set('text', e.target.value)} placeholder={t('post.textPlaceholder')} aria-label={t('post.textLabel')} />
        <PhotoUploader value={f.photos} onChange={(v) => set('photos', v)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('post.place')}><Input value={f.placeName} onChange={(e) => set('placeName', e.target.value)} placeholder={t('post.placeEx')} /></Field>
          <Field label={t('post.country')}><Input value={f.country} onChange={(e) => set('country', e.target.value)} placeholder={t('post.countryEx')} /></Field>
        </div>
        <button type="button" onClick={() => setMap((v) => !v)} className="text-sm font-semibold text-orange">{map ? t('post.hideMap') : f.lat != null ? t('post.changeCoords') : t('post.addCoords')}</button>
        {map && <LocationPicker lat={f.lat} lng={f.lng} onChange={(lat, lng) => setF((p) => ({ ...p, lat, lng }))} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('post.trip')}>
            <Select value={f.tripId} onChange={(e) => set('tripId', e.target.value)}>
              <option value="">{t('post.noTrip')}</option>
              {myTrips.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </Select>
          </Field>
          <Field label={t('post.distance')}><Input inputMode="decimal" value={f.distance} onChange={(e) => set('distance', e.target.value)} placeholder="0" /></Field>
        </div>
        <Field label={t('post.tags')} hint={t('post.tagsHint')}><Input value={f.tags} onChange={(e) => set('tags', e.target.value)} placeholder={t('post.tagsEx')} /></Field>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate">{t('post.draftSaved')}</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>{t('common.close')}</Button>
            <Button onClick={submit} disabled={!valid}>{t('post.publish')}</Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

/** Compact "create post" prompt shown on top of the feed. */
export function ComposerPrompt({ onOpen }: { onOpen: () => void }) {
  const me = useMe()
  if (!me) return null
  return (
    <div className="flex items-center gap-3 rounded-[2rem] bg-white p-3 shadow-card sm:p-4">
      <Avatar src={me.avatar} name={me.name} />
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 truncate rounded-full bg-sand-light px-5 py-3 text-left text-sm text-slate transition hover:bg-sand">{t('post.composePrompt')}</button>
      <button type="button" onClick={onOpen} aria-label={t('post.addPhotos')} className="hidden h-11 w-11 place-items-center rounded-full text-orange hover:bg-orange/10 sm:grid"><ImagePlus size={22} /></button>
    </div>
  )
}
