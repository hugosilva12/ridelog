import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Photo } from '@/components/ui/Photo'
import { IconButton } from '@/components/ui/Button'
import { fmtDate, tripDay } from '@/lib/format'
import type { Trip, TripEntry } from '@/types'
import { t } from '@/i18n'

/** Chronological "Rever viagem" player. Drives the parent map through onStep(index). */
export function TripReplay({ trip, entries, onStep, onClose, intervalMs = 3500 }: { trip: Trip; entries: TripEntry[]; onStep: (i: number, e: TripEntry) => void; onClose: () => void; intervalMs?: number }) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(true)
  const e = entries[i]

  useEffect(() => { if (e) onStep(i, e) }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!playing) return
    if (i >= entries.length - 1) return
    const t = setTimeout(() => setI((x) => x + 1), intervalMs)
    return () => clearTimeout(t)
  }, [playing, i, entries.length, intervalMs])

  if (!e) return null
  return (
    <div className="absolute inset-x-3 bottom-3 z-[1100] mx-auto max-w-md overflow-hidden rounded-3xl bg-asphalt text-paper shadow-lift" role="region" aria-label={t('trips.replay')}>
      <AnimatePresence mode="wait">
        <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-3 p-3">
          <Photo src={e.photos[0]} alt={e.title} className="h-24 w-24 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-orange">{t('trips.dayN', { n: tripDay(trip.startDate, e.date) })} · {e.time}</div>
            <div className="truncate font-display text-2xl font-bold uppercase leading-none">{e.title}</div>
            <div className="text-xs text-sand/80">{e.city} · {fmtDate(e.date, 'd MMM')}</div>
            <p className="mt-1 line-clamp-2 text-xs text-sand/70">{e.description}</p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center gap-1 border-t border-white/10 px-2 py-1.5">
        <IconButton label={t('trips.previous')} onClick={() => { setPlaying(false); setI(Math.max(0, i - 1)) }} className="text-paper hover:bg-white/10"><SkipBack size={18} /></IconButton>
        <IconButton label={playing ? t('trips.pause') : t('trips.play')} onClick={() => { if (i >= entries.length - 1) { setI(0); setPlaying(true) } else setPlaying(!playing) }} className="bg-orange text-white hover:bg-orange-dark">{playing ? <Pause size={18} /> : <Play size={18} />}</IconButton>
        <IconButton label={t('trips.next')} onClick={() => { setPlaying(false); setI(Math.min(entries.length - 1, i + 1)) }} className="text-paper hover:bg-white/10"><SkipForward size={18} /></IconButton>
        <div className="mx-2 h-1 flex-1 overflow-hidden rounded-full bg-white/15"><div className="h-full bg-orange transition-all" style={{ width: `${((i + 1) / entries.length) * 100}%` }} /></div>
        <span className="text-xs tabular-nums text-sand/80">{i + 1}/{entries.length}</span>
        <IconButton label={t('common.close')} onClick={onClose} className="text-paper hover:bg-white/10"><X size={18} /></IconButton>
      </div>
    </div>
  )
}
