import 'leaflet/dist/leaflet.css'
import { useEffect, type ReactNode } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import type { LatLngBoundsExpression, LatLngExpression } from 'leaflet'

/** OSM standard tiles. Attribution is mandatory per the OSM tile usage policy; do not remove. */
export const OSM_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'

function Resizer() {
  const map = useMap()
  useEffect(() => {
    const el = map.getContainer()
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(el)
    return () => ro.disconnect()
  }, [map])
  return null
}

export function FitBounds({ bounds, padding = 40, maxZoom = 12 }: { bounds: LatLngBoundsExpression | null; padding?: number; maxZoom?: number }) {
  const map = useMap()
  const key = bounds ? JSON.stringify(bounds) : ''
  useEffect(() => {
    if (bounds) map.fitBounds(bounds, { padding: [padding, padding], maxZoom })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key])
  return null
}

export function FlyTo({ target, zoom = 11 }: { target?: LatLngExpression | null; zoom?: number }) {
  const map = useMap()
  const key = target ? JSON.stringify(target) : ''
  useEffect(() => {
    if (target) map.flyTo(target, Math.max(map.getZoom(), zoom), { duration: 1.1 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key])
  return null
}

interface Props {
  className?: string
  center?: LatLngExpression
  zoom?: number
  interactive?: boolean
  children?: ReactNode
  onClick?: (lat: number, lng: number) => void
}

export function MapBase({ className, center = [15, 100], zoom = 5, interactive = true, children }: Props) {
  return (
    <MapContainer
      center={center} zoom={zoom} className={className} scrollWheelZoom={interactive} dragging={interactive} zoomControl={interactive}
      doubleClickZoom={interactive} touchZoom={interactive} keyboard={interactive} attributionControl
    >
      <TileLayer url={OSM_URL} attribution={OSM_ATTR} maxZoom={19} />
      <Resizer />
      {children}
    </MapContainer>
  )
}
