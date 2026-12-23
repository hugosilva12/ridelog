import { LocateFixed } from 'lucide-react'
import { useState } from 'react'
import { Marker, useMapEvents } from 'react-leaflet'
import { toast } from '@/stores/uiStore'
import { Button } from '@/components/ui/Button'
import { dotIcon } from './entryIcons'
import { FlyTo, MapBase } from './MapBase'
import { t } from '@/i18n'

function Clicker({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)) })
  return null
}

/** Pick coordinates by tapping the map or via the Geolocation API. */
export function LocationPicker({ lat, lng, onChange }: { lat?: number; lng?: number; onChange: (lat: number, lng: number) => void }) {
  const [busy, setBusy] = useState(false)
  const has = lat != null && lng != null && !Number.isNaN(lat) && !Number.isNaN(lng)
  const locate = () => {
    if (!navigator.geolocation) return toast(t('trips.geoUnsupported'), 'error')
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      (p) => { setBusy(false); onChange(+p.coords.latitude.toFixed(5), +p.coords.longitude.toFixed(5)); toast(t('trips.geoSet')) },
      () => { setBusy(false); toast(t('trips.geoDenied'), 'error') },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }
  return (
    <div>
      <div className="relative h-56 overflow-hidden rounded-2xl border border-asphalt/15">
        <MapBase className="h-full w-full" center={has ? [lat!, lng!] : [15, 100]} zoom={has ? 10 : 5}>
          <Clicker onPick={onChange} />
          {has && <><Marker position={[lat!, lng!]} icon={dotIcon()} /><FlyTo target={[lat!, lng!]} zoom={10} /></>}
        </MapBase>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="sm" icon={<LocateFixed size={16} />} onClick={locate} disabled={busy}>{busy ? t('trips.locating') : t('trips.useCurrentLocation')}</Button>
        <span className="text-xs text-slate">{has ? `${lat!.toFixed(4)}, ${lng!.toFixed(4)}` : t('trips.tapMap')}</span>
      </div>
    </div>
  )
}
