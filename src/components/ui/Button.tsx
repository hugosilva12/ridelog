import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from './cn'

type Variant = 'primary' | 'dark' | 'ghost' | 'light' | 'outline' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap'
const variants: Record<Variant, string> = {
  primary: 'bg-orange text-white hover:bg-orange-dark shadow-[0_8px_20px_-8px_rgb(255_99_46/0.7)]',
  dark: 'bg-asphalt text-paper hover:bg-asphalt-3',
  light: 'bg-paper text-asphalt hover:bg-white',
  ghost: 'text-asphalt hover:bg-asphalt/5',
  outline: 'border border-asphalt/20 text-asphalt hover:border-asphalt hover:bg-asphalt/5',
  danger: 'bg-red-600 text-white hover:bg-red-700',
}
const sizes: Record<Size, string> = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-[15px]', lg: 'h-14 px-8 text-base' }

interface Common { variant?: Variant; size?: Size; icon?: ReactNode; className?: string }

export function Button({ variant = 'primary', size = 'md', icon, className, children, ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', size = 'md', icon, className, children, ...rest }: Common & LinkProps) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
    </Link>
  )
}

export function IconButton({ label, className, children, ...rest }: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button aria-label={label} title={label} className={cn('grid h-10 w-10 place-items-center rounded-full transition hover:bg-asphalt/5 active:scale-90', className)} {...rest}>
      {children}
    </button>
  )
}
