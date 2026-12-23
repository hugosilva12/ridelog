import { t } from '@/i18n'
import { useState } from 'react'
import { usePhotoUrl } from '@/hooks/usePhotoUrl'
import { cn } from './cn'

interface Props { src?: string; alt: string; className?: string; eager?: boolean }

/** Lazy image with fade-in, supports idb: photos, and a graceful fallback on error. */
export function Photo({ src, alt, className, eager }: Props) {
  const url = usePhotoUrl(src)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <div className={cn('overflow-hidden bg-sand', !/\b(absolute|fixed|sticky)\b/.test(className ?? '') && 'relative', className)}>
      {url && !failed && (
        <img
          src={url}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover transition-opacity duration-500', loaded ? 'opacity-100' : 'opacity-0')}
        />
      )}
      {(failed || !url) && <div className="absolute inset-0 grid place-items-center bg-sand font-display text-sm uppercase tracking-widest text-slate">{t('ui.noImage')}</div>}
    </div>
  )
}
