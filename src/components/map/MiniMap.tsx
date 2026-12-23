import { useEffect, useRef, useState } from 'react'
import { Marker } from 'react-leaflet'
import { dotIcon } from './entryIcons'
import { FlyTo, MapBase } from './MapBase'

/** Non-interactive preview map, mounted only when scrolled into view. */
export function MiniMap({ lat, lng, className = 'h-40 w-full rounded-2xl', zoom = 9 }: { lat: number; lng: number; className?: string; zoom?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && (setVisible(true), io.disconnect()), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`relative overflow-hidden bg-sand-light ${className}`}>
      {visible && (
        <MapBase className="h-full w-full" center={[lat, lng]} zoom={zoom} interactive={false}>
          <Marker position={[lat, lng]} icon={dotIcon()} />
          <FlyTo target={[lat, lng]} zoom={zoom} />
        </MapBase>
      )}
    </div>
  )
}
