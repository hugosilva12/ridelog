import L from 'leaflet'
import { ChevronDown, ChevronUp, Layers } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Marker, Polyline, Popup } from 'react-leaflet'
import { Link, useSearchParams } from 'react-router-dom'
import { FitBounds, FlyTo, MapBase } from '@/components/map/MapBase'
import { dotIcon } from '@/components/map/entryIcons'
import { ButtonLink } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { Select } from '@/components/ui/Field'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { cn } from '@/components/ui/cn'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { PLACE_CATEGORY_LABEL } from '@/lib/labels'
import { allCountries, filterPlaces } from '@/services/explore'
import { entriesOf } from '@/services/queries'
import { PLACE_CATEGORIES, type PlaceCategory, type Trip } from '@/types'

interface Item { id: string; kind: 'trip' | 'place'; lat: number; lng: number; title: string; sub: string; photo?: string; rating?: number; href: string; color: string; mine?: boolean; trip?: Trip; author?: string }

const mineIcon = L.divIcon({ html: '<div style="width:22px;height:22px;border-radius:50%;background:#FF632E;border:3px solid #151718;box-shadow:0 0 0 4px rgba(255,99,46,.35),0 2px 8px rgba(0,0,0,.5)"></div>', className: '', iconSize: [22, 22], iconAnchor: [11, 11] })

export default function MapPage() {
  const { data, users } = useDb()
  const me = useMe()
  const [params] = useSearchParams()
  const [layers, setLayers] = useState({ ongoing: true, completed: true, places: true })
  const [country, setCountry] = useState(params.get('country') ?? '')
  const [category, setCategory] = useState<PlaceCategory | ''>('')
  const [selected, setSelected] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const items = useMemo<Item[]>(() => {
    const out: Item[] = []
    for (const trip of data.trips) {
      if (trip.visibility !== 'public' && trip.authorId !== me?.id) continue
      if (trip.status === 'planning') continue
      if (trip.status === 'ongoing' ? !layers.ongoing : !layers.completed) continue
      const es = entriesOf(data, trip.id)
      const e = es.at(-1)
      if (!e) continue
      if (country && !trip.countries.includes(country) && !es.some((x) => x.country === country)) continue
      const rated = es.filter((x) => x.rating)
      out.push({
        id: trip.id, kind: 'trip', lat: e.lat, lng: e.lng, title: trip.title, sub: `${e.placeName}, ${e.country}`, photo: trip.cover,
        rating: rated.length ? rated.reduce((s, x) => s + (x.rating ?? 0), 0) / rated.length : undefined, href: `/trips/${trip.id}`,
        color: trip.status === 'ongoing' ? '#FF632E' : '#344D41', mine: trip.authorId === me?.id, trip, author: users.get(trip.authorId)?.name,
      })
    }
    if (layers.places) {
      for (const p of filterPlaces(data, { country: country || undefined, placeCategory: category || undefined })) {
        out.push({ id: p.id, kind: 'place', lat: p.lat, lng: p.lng, title: p.name, sub: `${PLACE_CATEGORY_LABEL[p.category]} · ${p.city}`, photo: p.photos[0], rating: p.avg || undefined, href: `/places/${p.id}`, color: '#747B80' })
      }
    }
    return out.sort((a, b) => Number(!!b.mine) - Number(!!a.mine))
  }, [data, users, me?.id, layers, country, category])

  const sel = items.find((i) => i.id === selected)
  const route = useMemo(() => (sel?.trip ? entriesOf(data, sel.trip.id).map((e) => [e.lat, e.lng] as [number, number]) : []), [sel, data])
  const bounds = useMemo(() => {
    const pts = route.length > 1 ? route : items.map((i) => [i.lat, i.lng] as [number, number])
    return pts.length ? L.latLngBounds(pts) : null
  }, [route, items])
  const countries = useMemo(() => allCountries(data), [data])
  const toggle = (k: keyof typeof layers) => setLayers((l) => ({ ...l, [k]: !l[k] }))

  const list = (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.id}>
          <button onClick={() => { setSelected(i.id); setSheet(false) }} aria-pressed={selected === i.id} className={cn('flex w-full items-center gap-3 rounded-2xl p-2 text-left transition', selected === i.id ? 'bg-orange/10 ring-2 ring-orange' : 'bg-white hover:bg-sand-light')}>
            <Photo src={i.photo} alt={i.title} className="h-14 w-14 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{i.title}</div>
              <div className="truncate text-xs text-slate">{i.mine ? `${t('map.you')} · ` : ''}{i.sub}</div>
              {i.rating ? <Stars value={i.rating} size={11} /> : null}
            </div>
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: i.color }} />
          </button>
        </li>
      ))}
      {!items.length && <li className="p-6 text-center text-sm text-slate">{t('map.empty')}</li>}
    </ul>
  )

  const controls = (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Chip active={layers.ongoing} onClick={() => toggle('ongoing')}><span className="h-2 w-2 rounded-full bg-orange" />{t('map.ongoing')}</Chip>
        <Chip active={layers.completed} onClick={() => toggle('completed')}><span className="h-2 w-2 rounded-full bg-forest" />{t('map.completed')}</Chip>
        <Chip active={layers.places} onClick={() => toggle('places')}><span className="h-2 w-2 rounded-full bg-slate" />{t('map.places')}</Chip>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Select aria-label={t('explore.f.country')} value={country} onChange={(e) => setCountry(e.target.value)} className="!py-2 text-sm"><option value="">{t('map.allCountries')}</option>{countries.map((c) => <option key={c}>{c}</option>)}</Select>
        <Select aria-label={t('explore.f.category')} value={category} onChange={(e) => setCategory(e.target.value as PlaceCategory | '')} className="!py-2 text-sm"><option value="">{t('map.allCategories')}</option>{PLACE_CATEGORIES.map((c) => <option key={c} value={c}>{PLACE_CATEGORY_LABEL[c]}</option>)}</Select>
      </div>
    </div>
  )

  return (
    <div className="relative h-[calc(100dvh-4rem)] w-full overflow-hidden lg:h-dvh">
      <MapBase className="h-full w-full" zoom={4}>
        <FitBounds bounds={bounds} maxZoom={8} />
        {sel && route.length < 2 && <FlyTo target={[sel.lat, sel.lng]} zoom={9} />}
        {route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#FF632E', weight: 4, dashArray: '8 10', opacity: 0.9 }} />}
        {items.map((i) => (
          <Marker key={i.id} position={[i.lat, i.lng]} icon={i.mine ? mineIcon : dotIcon(i.color)} zIndexOffset={i.mine ? 1000 : selected === i.id ? 800 : 0} eventHandlers={{ click: () => setSelected(i.id) }}>
            <Popup>
              <div className="w-56 overflow-hidden rounded-2xl bg-white">
                <Photo src={i.photo} alt={i.title} className="h-24 w-full" />
                <div className="p-3">
                  <div className="font-display text-lg font-bold uppercase leading-tight">{i.title}</div>
                  <div className="text-xs text-slate">{i.sub}</div>
                  {i.author && <div className="text-xs text-slate">{t('map.by', { name: i.author })}</div>}
                  {i.rating ? <Stars value={i.rating} size={12} className="mt-1" /> : null}
                  <Link to={i.href} className="mt-2 inline-block text-xs font-semibold text-orange hover:underline">{i.kind === 'trip' ? t('map.openTrip') : t('map.openPlace')} →</Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapBase>

      {/* Desktop side panel */}
      <aside className="absolute left-4 top-4 z-[1100] hidden max-h-[calc(100%-2rem)] w-96 flex-col gap-3 overflow-hidden rounded-[2rem] bg-paper/95 p-4 shadow-lift backdrop-blur lg:flex">
        <h1 className="text-4xl font-bold">{t('map.title')}</h1>
        {controls}
        <p className="text-xs font-semibold uppercase tracking-wider text-slate">{t('map.results', { n: items.length })}</p>
        <div className="scrollbar-none -mr-1 flex-1 overflow-y-auto pr-1">{list}</div>
        {sel?.trip && (
          <div className="space-y-2 border-t border-asphalt/10 pt-3">
            <p className="text-xs text-slate">{t('map.route')}</p>
            <ButtonLink to={sel.href} className="w-full">{t('map.openTrip')}</ButtonLink>
          </div>
        )}
      </aside>

      {/* Mobile controls + bottom sheet */}
      <div className="absolute inset-x-3 top-3 z-[1100] lg:hidden">
        <button onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} className="flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-sm font-semibold shadow-lift"><Layers size={16} />{t('map.layers')}</button>
        {showFilters && <div className="mt-2 rounded-3xl bg-paper p-4 shadow-lift">{controls}</div>}
      </div>
      <div className={cn('absolute inset-x-0 bottom-0 z-[1100] flex flex-col rounded-t-[2rem] bg-paper shadow-lift transition-[height] duration-300 lg:hidden', sheet ? 'h-[60%]' : 'h-auto')}>
        <button onClick={() => setSheet(!sheet)} aria-label={sheet ? t('map.collapse') : t('map.expand')} className="flex items-center justify-between px-5 py-3 text-sm font-semibold">
          <span>{t('map.list')} · {t('map.results', { n: items.length })}</span>{sheet ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </button>
        {sel?.trip && !sheet && <div className="px-4 pb-3"><ButtonLink to={sel.href} className="w-full">{t('map.openTrip')}: {sel.title}</ButtonLink></div>}
        {sheet && <div className="flex-1 overflow-y-auto px-4 pb-4">{list}</div>}
      </div>
    </div>
  )
}
