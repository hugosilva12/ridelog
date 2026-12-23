import { Photo } from './Photo'
import { cn } from './cn'

const sizes = { xs: 'h-6 w-6', sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-16 w-16', xl: 'h-28 w-28 sm:h-36 sm:w-36' }

export function Avatar({ src, name, size = 'md', ring, className }: { src?: string; name: string; size?: keyof typeof sizes; ring?: boolean; className?: string }) {
  return <Photo src={src} alt={name} className={cn('shrink-0 rounded-full', sizes[size], ring && 'ring-4 ring-paper', className)} />
}
