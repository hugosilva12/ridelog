import L from 'leaflet'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bed, Compass, Flag, Fuel, Landmark, MapPin, Mountain, Route, Utensils, Wrench, type LucideIcon } from 'lucide-react'
import type { EntryType } from '@/types'

export const ENTRY_ICON: Record<EntryType, LucideIcon> = {
  paragem: MapPin, estrada: Route, restaurante: Utensils, alojamento: Bed, miradouro: Mountain,
  monumento: Landmark, abastecimento: Fuel, manutencao: Wrench, aventura: Compass, outro: Flag,
}

export type MarkerRole = 'start' | 'current' | 'dest' | 'normal'

const cache = new Map<string, L.DivIcon>()

/** Numbered marker with a type glyph. Cached by key to avoid re-rendering HTML. */
export function entryMarkerIcon(n: number, type: EntryType, role: MarkerRole, active: boolean): L.DivIcon {
  const key = `${n}|${type}|${role}|${active}`
  const hit = cache.get(key)
  if (hit) return hit
  const Icon = ENTRY_ICON[type]
  const glyph = renderToStaticMarkup(<Icon size={14} strokeWidth={2.4} />)
  const cls = ['rl-marker', role !== 'normal' && role, active && 'active'].filter(Boolean).join(' ')
  const html = `<div class="${cls}" style="position:relative;width:36px;height:36px">${glyph}<span style="position:absolute;top:-7px;right:-7px;min-width:18px;height:18px;border-radius:9px;background:#F7F6F2;color:#151718;font:700 10px/18px Inter,sans-serif;text-align:center;padding:0 3px;box-shadow:0 1px 3px rgba(0,0,0,.35)">${n}</span></div>`
  const icon = L.divIcon({ html, className: '', iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -20] })
  cache.set(key, icon)
  return icon
}

export const dotIcon = (color = '#FF632E') =>
  L.divIcon({ html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>`, className: '', iconSize: [14, 14], iconAnchor: [7, 7] })
