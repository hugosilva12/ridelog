import { useEffect, useState } from 'react'
import { isLocalPhoto, resolvePhotoUrl } from '@/repositories/photoStore'

export function usePhotoUrl(src?: string) {
  const [url, setUrl] = useState(src && !isLocalPhoto(src) ? src : '')
  useEffect(() => {
    let alive = true
    if (!src) return setUrl('')
    if (!isLocalPhoto(src)) return setUrl(src)
    resolvePhotoUrl(src).then((u) => alive && setUrl(u))
    return () => { alive = false }
  }, [src])
  return url
}
