import { cn } from '@/components/ui/cn'

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-sand-light p-1">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
          className={cn('h-11 flex-1 rounded-full px-3 text-sm font-semibold transition', value === o.id ? 'bg-asphalt text-paper shadow' : 'text-asphalt/70 hover:text-asphalt')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
