import { t } from '@/i18n'
import { Star } from 'lucide-react'
import { cn } from './cn'

export function Stars({ value, size = 16, className }: { value: number; size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value.toFixed(1)} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? 'fill-orange text-orange' : 'text-asphalt/20'} />
      ))}
    </span>
  )
}

export function StarInput({ value, onChange, size = 28 }: { value: number; onChange: (v: number) => void; size?: number }) {
  return (
    <div className="inline-flex gap-1" role="radiogroup" aria-label={t('ui.rating')}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} estrelas`} onClick={() => onChange(value === i ? 0 : i)} className="p-0.5 transition active:scale-90">
          <Star size={size} className={i <= value ? 'fill-orange text-orange' : 'text-asphalt/25'} />
        </button>
      ))}
    </div>
  )
}
