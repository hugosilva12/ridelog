import type { ReactNode } from 'react'
import { cn } from './cn'

export function Chip({ children, active, onClick, className }: { children: ReactNode; active?: boolean; onClick?: () => void; className?: string }) {
  const cls = cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition', active ? 'bg-asphalt text-paper' : 'bg-sand-light text-asphalt hover:bg-sand', className)
  return onClick ? <button type="button" aria-pressed={active} onClick={onClick} className={cls}>{children}</button> : <span className={cls}>{children}</span>
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { id: T; label: string; icon?: ReactNode }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('scrollbar-none flex gap-1 overflow-x-auto border-b border-asphalt/10', className)}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cn('relative flex items-center gap-2 whitespace-nowrap px-4 py-3 font-display text-lg font-semibold uppercase tracking-wide transition', value === t.id ? 'text-asphalt' : 'text-slate hover:text-asphalt')}>
          {t.icon}{t.label}
          {value === t.id && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-orange" />}
        </button>
      ))}
    </div>
  )
}

export function Stat({ label, value, unit, dark }: { label: string; value: ReactNode; unit?: string; dark?: boolean }) {
  return (
    <div>
      <div className={cn('font-display text-4xl font-bold leading-none sm:text-5xl', dark && 'text-paper')}>{value}{unit && <span className="ml-1 text-xl text-orange">{unit}</span>}</div>
      <div className={cn('mt-1 text-xs font-semibold uppercase tracking-widest', dark ? 'text-sand/70' : 'text-slate')}>{label}</div>
    </div>
  )
}
