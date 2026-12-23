import L from 'leaflet'
import { Maximize2, Minimize2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Marker, Polyline, Popup, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { Photo } from '@/components/ui/Photo'
import { ENTRY_TYPE_LABEL } from '@/lib/labels'
import { fmtDate, tripDay } from '@/lib/format'
import type { RouteFeature, Trip, TripEntry } from '@/types'
import { entryMarkerIcon, type MarkerRole } from './entryIcons'
import { FitBounds, FlyTo, MapBase } from './MapBase'
import { t } from '@/i18n'

interface Props {
  trip: Trip
  entries: TripEntry[] // chronological, already filtered
  routes?: RouteFeature[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  /** highlight a trip day (1-based) */
  highlightDay?: number | null
  /** show only first N entries (replay) */
  limit?: number
  className?: string
  fullscreenButton?: boolean
  /** fit to all entries even when selection changes */
  fitKey?: string
}

const sortChrono = (a: TripEntry, b: TripEntry) => (a.date + a.time).localeCompare(b.date + b.time)

function FullscreenToggle({ target }: { target: React.RefObject<HTMLDivElement | null> }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const f = () => setOn(document.fullscreenElement === target.current)
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [target])
  return (
    <button
      type="button" aria-label={on ? t('trips.exitFullscreen') : t('trips.fullscreen')}
      onClick={() => (on ? document.exitFullscreen() : target.current?.requestFullscreen?.())}
      className="absolute right-3 top-3 z-[1000] grid h-10 w-10 place-items-center rounded-xl bg-white shadow-card hover:bg-sand-light"
    >
      {on ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
    </button>
  )
}

function InvalidateOnChange({ dep }: { dep: unknown }) {
  const map = useMap()
  useEffect(() => { setTimeout(() => map.invalidateSize(), 50) }, [map, dep])
  return null
}

export function TripMap({ trip, entries, routes = [], selectedId, onSelect, highlightDay, limit, className = 'h-full w-full', fullscreenButton = true, fitKey }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const markers = useRef<Record<string, L.Marker | null>>({})
  const sorted = useMemo(() => [...entries].sort(sortChrono), [entries])
  const shown = limit != null ? sorted.slice(0, limit) : sorted
  const positions = shown.map((e) => [e.lat, e.lng] as [number, number])
  const bounds = useMemo(() => (sorted.length ? L.latLngBounds(sorted.map((e) => [e.lat, e.lng] as [number, number])) : null), [sorted])
  const selected = sorted.find((e) => e.id === selectedId)
  const tripRoutes = routes.filter((r) => r.properties.tripId === trip.id)
  const fullRoute = tripRoutes.find((r) => r.properties.day == null) ?? (tripRoutes.length ? tripRoutes[0] : undefined)
  const approximate = !fullRoute || fullRoute.properties.approximate
  const lastId = sorted.at(-1)?.id
  const firstId = sorted[0]?.id

  // Highlighted segment: points of that day plus the previous stop, so the leg that led there is shown.
  const dayPositions = useMemo(() => {
    if (!highlightDay) return null
    const idxs = sorted.map((e, i) => (tripDay(trip.startDate, e.date) === highlightDay ? i : -1)).filter((i) => i >= 0)
    if (!idxs.length) return null
    const from = Math.max(0, idxs[0] - 1)
    return sorted.slice(from, idxs.at(-1)! + 1).map((e) => [e.lat, e.lng] as [number, number])
  }, [highlightDay, sorted, trip.startDate])

  useEffect(() => {
    if (selectedId && limit == null) markers.current[selectedId]?.openPopup()
  }, [selectedId, limit])

  const role = (id: string): MarkerRole => (id === firstId ? 'start' : id === lastId ? (trip.status === 'ongoing' ? 'current' : 'dest') : 'normal')

  return (
    <div ref={wrapRef} className={`relative isolate ${className}`}>
      <MapBase className="h-full w-full rounded-[inherit]">
        <FitBounds bounds={fitKey !== undefined || !selected ? bounds : null} key={fitKey} />
        <InvalidateOnChange dep={fitKey} />
        {selected && <FlyTo target={[selected.lat, selected.lng]} zoom={10} />}
        {fullRoute && limit == null && (
          <Polyline positions={fullRoute.geometry.coordinates.map(([lng, lat]) => [lat, lng] as [number, number])}
            pathOptions={{ color: '#151718', weight: 4, opacity: dayPositions ? 0.25 : 0.75, dashArray: fullRoute.properties.approximate ? '8 8' : undefined }} />
        )}
        {(!fullRoute || limit != null) && positions.length > 1 && (
          <Polyline positions={positions} pathOptions={{ color: limit != null ? '#FF632E' : '#151718', weight: limit != null ? 5 : 3, opacity: 0.8, dashArray: limit != null ? undefined : '8 8' }} />
        )}
        {dayPositions && dayPositions.length > 1 && <Polyline positions={dayPositions} pathOptions={{ color: '#FF632E', weight: 6, opacity: 0.95 }} />}
        {shown.map((e) => {
          const n = sorted.indexOf(e) + 1
          return (
            <Marker key={e.id} position={[e.lat, e.lng]} icon={entryMarkerIcon(n, e.type, role(e.id), e.id === selectedId)}
              zIndexOffset={e.id === selectedId ? 1000 : role(e.id) !== 'normal' ? 500 : 0}
              ref={(m) => { markers.current[e.id] = m }} eventHandlers={{ click: () => onSelect?.(e.id) }}>
              <Popup closeButton>
                <div className="overflow-hidden rounded-2xl bg-white">
                  <Photo src={e.photos[0]} alt={e.title} className="h-28 w-full" />
                  <div className="p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-orange">{t('trips.dayN', { n: tripDay(trip.startDate, e.date) })} · {ENTRY_TYPE_LABEL[e.type]}</div>
                    <div className="mt-0.5 font-display text-xl font-bold uppercase leading-tight">{e.title}</div>
                    <div className="text-xs text-slate">{fmtDate(e.date, 'd MMM yyyy')} · {e.time} · {e.city}</div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-asphalt/80">{e.description}</p>
                    <Link to={`/entries/${e.id}`} className="mt-2 inline-block text-xs font-semibold text-orange hover:underline">{t('trips.openEntry')} →</Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapBase>
      {fullscreenButton && <FullscreenToggle target={wrapRef} />}
      <div className="pointer-events-none absolute bottom-6 left-3 z-[1000] rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-slate shadow">
        {approximate ? t('trips.routeApprox') : t('trips.routeDemo')}
      </div>
    </div>
  )
}
