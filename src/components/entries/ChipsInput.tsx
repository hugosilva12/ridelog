import { X } from 'lucide-react'
import { useState } from 'react'
import { Chip } from '@/components/ui/Chip'
import { Input } from '@/components/ui/Field'
import { t } from '@/i18n'

/** Multi-value chips with optional quick suggestions and free text (Enter or comma to add). */
export function ChipsInput({ value, onChange, suggestions = [], placeholder, prefix = '' }: { value: string[]; onChange: (v: string[]) => void; suggestions?: string[]; placeholder?: string; prefix?: string }) {
  const [text, setText] = useState('')
  const add = (raw: string) => {
    const v = raw.trim().replace(/^#/, '')
    if (!v || value.some((x) => x.toLowerCase() === v.toLowerCase())) return setText('')
    onChange([...value, v])
    setText('')
  }
  const remove = (v: string) => onChange(value.filter((x) => x !== v))
  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {value.map((v) => (
            <span key={v} className="inline-flex items-center gap-1.5 rounded-full bg-asphalt py-1.5 pl-3.5 pr-2 text-sm font-medium text-paper">
              {prefix}{v}
              <button type="button" aria-label={t('trips.remove', { v })} onClick={() => remove(v)} className="grid h-5 w-5 place-items-center rounded-full hover:bg-white/20"><X size={13} /></button>
            </span>
          ))}
        </div>
      )}
      <Input
        value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} onBlur={() => add(text)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text) } }}
      />
      {suggestions.filter((s) => !value.includes(s)).length > 0 && (
        <div className="scrollbar-none mt-2 flex gap-2 overflow-x-auto">
          {suggestions.filter((s) => !value.includes(s)).map((s) => <Chip key={s} onClick={() => add(s)}>+ {s}</Chip>)}
        </div>
      )}
    </div>
  )
}
