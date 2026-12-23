import L from 'leaflet'
import { useMemo } from 'react'
import { Marker, Popup } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { dotIcon } from './entryIcons'
import { FitBounds, MapBase } from './MapBase'
import { t } from '@/i18n'

export interface MapPoint { id: string; lat: number; lng: number; title: string; subtitle?: string; photo?: string; href?: string; rating?: number; color?: string }

/** Generic multi-point map: community adventures, discovery, profile world map. */
export function PointsMap({ points, className = 'h-96 w-full rounded-3xl', interactive = true }: { points: MapPoint[]; className?: string; interactive?: boolean }) {
  const bounds = useMemo(() => (points.length ? L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])) : null), [points])
  return (
    <MapBase className={className} interactive={interactive} zoom={3}>
      <FitBounds bounds={bounds} maxZoom={8} />
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={dotIcon(p.color)}>
          <Popup>
            <div className="overflow-hidden rounded-2xl bg-white">
              {p.photo && <Photo src={p.photo} alt={p.title} className="h-24 w-full" />}
              <div className="p-3">
                <div className="font-display text-lg font-bold uppercase leading-tight">{p.title}</div>
                {p.subtitle && <div className="text-xs text-slate">{p.subtitle}</div>}
                {p.rating ? <Stars value={p.rating} size={12} className="mt-1" /> : null}
                {p.href && <Link to={p.href} className="mt-2 inline-block text-xs font-semibold text-orange hover:underline">{t('trips.seeMore')} →</Link>}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapBase>
  )
}
