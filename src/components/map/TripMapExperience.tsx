import { motion, useDragControls } from 'framer-motion'
import { PlayCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Chip } from '@/components/ui/Chip'
import { Button } from '@/components/ui/Button'
import { EntryCard } from '@/components/trips/EntryCard'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import { ENTRY_TYPE_LABEL, STATUS_LABEL } from '@/lib/labels'
import { fmtShort, tripDay } from '@/lib/format'
import type { EntryType, RouteFeature, Trip, TripEntry } from '@/types'
import { TripMap } from './TripMap'
import { TripReplay } from './TripReplay'
import { t } from '@/i18n'

/**
 * Map + diary. Desktop: map left, scrollable diary right, synced both ways.
 * Mobile: full map with a draggable bottom sheet holding the diary.
 */
export function TripMapExperience({ trip, entries, routes, heightClass = 'h-[calc(100dvh-4rem)] lg:h-dvh', autoReplay }: { trip: Trip; entries: TripEntry[]; routes: RouteFeature[]; heightClass?: string; autoReplay?: boolean }) {
  const desktop = useIsDesktop()
  const [type, setType] = useState<EntryType | 'all'>('all')
  const [day, setDay] = useState<number | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [replay, setReplay] = useState(!!autoReplay)
  const [replayIdx, setReplayIdx] = useState<number | undefined>(autoReplay ? 0 : undefined)
  const [sheetOpen, setSheetOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const drag = useDragControls()

  const sorted = useMemo(() => [...entries].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), [entries])
  const days = useMemo(() => [...new Set(sorted.map((e) => tripDay(trip.startDate, e.date)))], [sorted, trip.startDate])
  const types = useMemo(() => [...new Set(sorted.map((e) => e.type))], [sorted])
  const filtered = useMemo(() => sorted.filter((e) => type === 'all' || e.type === type), [sorted, type])
  const visible = day ? filtered.filter((e) => tripDay(trip.startDate, e.date) === day) : filtered
  const numberOf = (id: string) => sorted.findIndex((e) => e.id === id) + 1

  useEffect(() => {
    if (!selected) return
    listRef.current?.querySelector(`[data-entry="${selected}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [selected])

  const startReplay = () => { setSelected(null); setDay(null); setType('all'); setReplayIdx(0); setReplay(true); setSheetOpen(false) }
  const stopReplay = () => { setReplay(false); setReplayIdx(undefined) }

  const filters = (
    <div className="space-y-2">
      <div className="scrollbar-none flex gap-2 overflow-x-auto">
        <Chip active={type === 'all'} onClick={() => setType('all')}>{t('trips.all')}</Chip>
        {types.map((t) => <Chip key={t} active={type === t} onClick={() => setType(t)}>{ENTRY_TYPE_LABEL[t]}</Chip>)}
      </div>
      <div className="scrollbar-none flex gap-2 overflow-x-auto">
        <Chip active={day === null} onClick={() => setDay(null)}>{t('trips.allDays')}</Chip>
        {days.map((d) => <Chip key={d} active={day === d} onClick={() => setDay(d)}>{t('trips.dayN', { n: d })}</Chip>)}
      </div>
    </div>
  )

  const list = (
    <div className="space-y-3" ref={listRef}>
      {visible.length === 0 && <p className="py-8 text-center text-sm text-slate">{t('trips.noFilterResults')}</p>}
      {visible.map((e) => (
        <div key={e.id} data-entry={e.id}>
          <EntryCard entry={e} trip={trip} index={numberOf(e.id)} compact active={e.id === selected} onClick={() => { setSelected(e.id); if (!desktop) setSheetOpen(false) }} />
        </div>
      ))}
    </div>
  )

  const map = (
    <TripMap
      trip={trip} entries={visible} routes={routes} selectedId={selected} onSelect={setSelected} highlightDay={day}
      limit={replay && replayIdx != null ? replayIdx + 1 : undefined} fitKey={`${type}|${day}|${replay}`} className="h-full w-full"
    />
  )

  const replayUi = replay && (
    <TripReplay trip={trip} entries={sorted} onStep={(i, e) => { setReplayIdx(i); setSelected(e.id) }} onClose={stopReplay} />
  )

  if (desktop) {
    return (
      <div className={`isolate grid grid-cols-[minmax(0,1fr)_26rem] ${heightClass}`}>
        <div className="relative">{map}{replayUi}</div>
        <aside className="flex min-h-0 flex-col border-l border-asphalt/10 bg-paper">
          <div className="space-y-3 border-b border-asphalt/10 p-4">
            <div className="flex items-center justify-between gap-2">
              <div><div className="eyebrow">{trip.status === 'ongoing' ? STATUS_LABEL.ongoing : t('trips.diary')}</div><h2 className="text-2xl font-bold leading-none">{trip.title}</h2></div>
              <Button size="sm" icon={<PlayCircle size={16} />} onClick={startReplay}>{t('trips.replay')}</Button>
            </div>
            {filters}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">{list}</div>
        </aside>
      </div>
    )
  }

  return (
    <div className={`relative isolate ${heightClass} overflow-hidden`}>
      {map}
      {replayUi}
      {!replay && (
        <>
          <div className="absolute left-16 right-16 top-3 z-[1000] rounded-2xl bg-paper/95 p-2 shadow-card backdrop-blur">{filters}</div>
          <Button size="sm" className="absolute right-3 top-16 z-[1000]" icon={<PlayCircle size={16} />} onClick={startReplay}>{t('trips.replayShort')}</Button>
          <motion.div
            drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.15}
            onDragEnd={(_, i) => setSheetOpen(i.offset.y < -40 ? true : i.offset.y > 40 ? false : sheetOpen)}
            animate={{ height: sheetOpen ? '72%' : '120px' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="absolute inset-x-0 bottom-0 z-[1050] flex flex-col rounded-t-[2rem] bg-paper shadow-[0_-12px_40px_-12px_rgb(0,0,0,0.35)]"
          >
            <button className="touch-none px-6 pb-2 pt-3" aria-label={sheetOpen ? t('trips.closeDiary') : t('trips.openDiary')} onPointerDown={(e) => drag.start(e)} onClick={() => setSheetOpen(!sheetOpen)}>
              <span className="mx-auto block h-1.5 w-12 rounded-full bg-asphalt/20" />
              <span className="mt-2 block text-left font-display text-xl font-bold uppercase">{t('trips.nRecords', { n: visible.length })}{day ? ` · ${t('trips.dayN', { n: day })}` : ''}{!sheetOpen && visible[0] ? ` — ${fmtShort(visible[0].date)}` : ''}</span>
            </button>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">{list}</div>
          </motion.div>
        </>
      )}
    </div>
  )
}
