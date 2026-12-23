import { FilePenLine, MapPinPlus, Route } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { useUiStore } from '@/stores/uiStore'

/** Global "+" launcher: quick moment on the active trip, new post, or new trip. */
export function QuickAdd() {
  const { quickEntryOpen, setQuickEntryOpen } = useUiStore()
  const { data } = useDb()
  const me = useMe()
  const nav = useNavigate()
  const active = data.trips.filter((t) => t.authorId === me?.id && t.status !== 'completed').sort((a, b) => (a.status === 'ongoing' ? -1 : 1) - (b.status === 'ongoing' ? -1 : 1))[0]
  const go = (to: string) => { setQuickEntryOpen(false); nav(to) }
  const items = [
    { icon: MapPinPlus, title: t('nav.logMoment'), sub: active ? t('quick.inTrip', { trip: active.title }) : t('quick.createTripFirst'), to: active ? `/trips/${active.id}/entries/new` : '/trips/new' },
    { icon: FilePenLine, title: t('quick.newPost'), sub: t('quick.newPostSub'), to: '/feed?compose=1' },
    { icon: Route, title: t('quick.newTrip'), sub: t('quick.newTripSub'), to: '/trips/new' },
  ]
  return (
    <Modal open={quickEntryOpen} onClose={() => setQuickEntryOpen(false)} title={t('quick.title')}>
      <div className="space-y-3">
        {items.map(({ icon: Icon, title, sub, to }, i) => (
          <button key={title} onClick={() => go(to)} className={`flex w-full items-center gap-4 rounded-3xl p-4 text-left transition active:scale-[0.98] ${i === 0 ? 'bg-orange text-white' : 'bg-white shadow-card hover:shadow-lift'}`}>
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${i === 0 ? 'bg-white/20' : 'bg-sand text-orange'}`}><Icon size={24} /></span>
            <span><span className="block text-lg font-semibold">{title}</span><span className={`block text-sm ${i === 0 ? 'text-white/85' : 'text-slate'}`}>{sub}</span></span>
          </button>
        ))}
      </div>
    </Modal>
  )
}
