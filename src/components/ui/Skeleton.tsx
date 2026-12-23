import { cn } from './cn'
export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-2xl bg-sand/80', className)} aria-hidden />

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-8" role="status" aria-label="A carregar">
      <Skeleton className="h-56 w-full rounded-[2rem]" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  )
}
