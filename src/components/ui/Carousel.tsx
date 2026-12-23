import { t } from '@/i18n'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Photo } from './Photo'
import { cn } from './cn'

/** Native scroll-snap carousel: swipe on touch, arrows + dots on desktop. */
export function Carousel({ photos, alt, className, aspect = 'aspect-[4/3]' }: { photos: string[]; alt: string; className?: string; aspect?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const go = (n: number) => ref.current?.scrollTo({ left: n * ref.current.clientWidth, behavior: 'smooth' })
  if (!photos.length) return null
  return (
    <div className={cn('group relative overflow-hidden', className)}>
      <div ref={ref} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto">
        {photos.map((p, k) => (
          <Photo key={p + k} src={p} alt={`${alt} — foto ${k + 1}`} className={cn('w-full shrink-0 snap-center', aspect)} />
        ))}
      </div>
      {photos.length > 1 && (
        <>
          {i > 0 && <button aria-label={t('ui.prevPhoto')} onClick={() => go(i - 1)} className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 shadow group-hover:block"><ChevronLeft size={18} /></button>}
          {i < photos.length - 1 && <button aria-label={t('ui.nextPhoto')} onClick={() => go(i + 1)} className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 shadow group-hover:block"><ChevronRight size={18} /></button>}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {photos.map((_, k) => <span key={k} className={cn('h-1.5 rounded-full bg-white transition-all', k === i ? 'w-5' : 'w-1.5 opacity-60')} />)}
          </div>
          <span className="absolute right-3 top-3 rounded-full bg-asphalt/70 px-2.5 py-1 text-xs font-semibold text-white">{i + 1}/{photos.length}</span>
        </>
      )}
    </div>
  )
}
