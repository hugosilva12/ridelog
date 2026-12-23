import { Globe } from 'lucide-react'
import { LANGS, useLang, useLangStore } from '@/i18n'
import { cn } from '@/components/ui/cn'

/** Compact PT / EN / TH segmented switch. */
export function LangSwitch({ dark, className }: { dark?: boolean; className?: string }) {
  const lang = useLang()
  const setLang = useLangStore((s) => s.setLang)
  return (
    <div role="group" aria-label="Language" className={cn('inline-flex items-center gap-0.5 rounded-full p-1 text-xs font-bold', dark ? 'bg-white/15 text-paper' : 'bg-asphalt/5 text-asphalt', className)}>
      <Globe size={14} className="mx-1.5 opacity-60" aria-hidden />
      {LANGS.map((l) => (
        <button key={l.id} type="button" lang={l.id} aria-pressed={lang === l.id} title={l.label} onClick={() => setLang(l.id)}
          className={cn('rounded-full px-2.5 py-1 transition', lang === l.id ? 'bg-orange text-white' : 'opacity-70 hover:opacity-100')}>{l.short}</button>
      ))}
    </div>
  )
}
