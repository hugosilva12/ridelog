import { Link } from 'react-router-dom'
import { cn } from '@/components/ui/cn'

export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#FF632E" />
      <path d="M13 47c11 0 8-15 19-15s8-15 19-15" fill="none" stroke="#151718" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="13" cy="47" r="4.5" fill="#F7F6F2" />
      <circle cx="51" cy="17" r="4.5" fill="#F7F6F2" />
    </svg>
  )
}

export function Logo({ light, to = '/', className }: { light?: boolean; to?: string; className?: string }) {
  return (
    <Link to={to} aria-label="RIDELOG — página inicial" className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className={cn('font-display text-[1.7rem] font-extrabold leading-none tracking-[0.06em]', light ? 'text-paper' : 'text-asphalt')}>
        RIDE<span className="text-orange">LOG</span>
      </span>
    </Link>
  )
}
