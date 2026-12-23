import { LayoutGrid, Map as MapIcon } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { PointsMap, type MapPoint } from '@/components/map/PointsMap'
import { FilterPanel } from '@/components/explore/FilterPanel'
import { SearchBox, SearchResultsView } from '@/components/explore/SearchBox'
import { DestinationCard, PhotoMosaic, PlaceTile, RiderCard, RoadCard, Section } from '@/components/explore/Sections'
import { TripCard } from '@/components/trips/TripCard'
import { cn } from '@/components/ui/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { allCountries, amazingRoads, communityPhotos, destinations, filterPlaces, filterTrips, popularTrips, searchAll, suggestedRiders, type ExploreFilters } from '@/services/explore'

export default function Explore() {
  const { data } = useDb()
  const me = useMe()
  const [query, setQuery] = useState('')
  const dq = useDeferredValue(query)
  const [filters, setFilters] = useState<ExploreFilters>({})
  const [view, setView] = useState<'grid' | 'map'>('grid')

  const facts = useMemo(() => filterTrips(data, filters), [data, filters])
  const places = useMemo(() => filterPlaces(data, filters), [data, filters])
  const countries = useMemo(() => allCountries(data), [data])
  const results = useMemo(() => searchAll(data, dq), [data, dq])
  const searching = dq.trim().length >= 2
  const filtered = Object.values(filters).some(Boolean)
  const popular = useMemo(() => (filtered ? facts : popularTrips(data, facts, 7)), [data, facts, filtered])
  const riders = useMemo(() => suggestedRiders(data, me?.id, 6), [data, me?.id])
  const dest = useMemo(() => destinations(data, 5), [data])
  const roads = useMemo(() => amazingRoads(data, filters, 6), [data, filters])
  const top = useMemo(() => [...places].filter((p) => p.count > 0).sort((a, b) => b.avg - a.avg || b.count - a.count).slice(0, 6), [places])
  const photos = useMemo(() => communityPhotos(data, filters, 15), [data, filters])

  const points = useMemo<MapPoint[]>(() => {
    const tp: MapPoint[] = facts.flatMap((x) => {
      const e = x.entries.at(-1)
      return e ? [{ id: `t-${x.trip.id}`, lat: e.lat, lng: e.lng, title: x.trip.title, subtitle: `${e.placeName}, ${e.country}`, photo: x.trip.cover, href: `/trips/${x.trip.id}`, rating: x.rating || undefined, color: '#FF632E' }] : []
    })
    const pp: MapPoint[] = places.map((p) => ({ id: `p-${p.id}`, lat: p.lat, lng: p.lng, title: p.name, subtitle: `${p.city}, ${p.country}`, photo: p.photos[0], href: `/places/${p.id}`, rating: p.avg || undefined, color: '#344D41' }))
    return [...tp, ...pp]
  }, [facts, places])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
      <header className="mb-6">
        <p className="eyebrow">{t('explore.eyebrow')}</p>
        <h1 className="display-xl">{t('explore.title')}</h1>
        <p className="mt-2 max-w-xl text-slate">{t('explore.intro')}</p>
      </header>
      <SearchBox value={query} onChange={setQuery} />

      {searching ? (
        <div className="mt-8"><SearchResultsView results={results} query={dq.trim()} /></div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1"><FilterPanel filters={filters} onChange={setFilters} countries={countries} /></div>
            <div role="tablist" className="flex rounded-full bg-white p-1 shadow-card">
              {([['grid', t('explore.grid'), LayoutGrid], ['map', t('explore.map'), MapIcon]] as const).map(([id, label, Icon]) => (
                <button key={id} role="tab" aria-selected={view === id} onClick={() => setView(id)} className={cn('flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition', view === id ? 'bg-asphalt text-paper' : 'text-slate')}><Icon size={16} />{label}</button>
              ))}
            </div>
          </div>

          {view === 'map' ? (
            <div className="mt-6" aria-label={t('explore.mapView')}><PointsMap points={points} className="h-[70dvh] w-full rounded-[2rem]" /></div>
          ) : (
            <>
              <Section eyebrow={t('explore.g.trips')} title={filtered ? t('explore.popularFiltered') : t('explore.popular')}>
                {popular.length ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {popular.map((x, i) => <TripCard key={x.trip.id} trip={x.trip} tall={!filtered && i === 0} className={!filtered && i === 0 ? 'sm:row-span-2' : ''} />)}
                  </div>
                ) : <EmptyState icon={<MapIcon size={28} />} title={t('explore.popularFiltered')} text={t('explore.noTrips')} />}
              </Section>

              {riders.length > 0 && (
                <Section title={t('explore.riders')}>
                  <div className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
                    {riders.map((r) => <RiderCard key={r.user.id} r={r} />)}
                  </div>
                </Section>
              )}

              {dest.length > 0 && (
                <Section title={t('explore.destinations')}>
                  <div className="grid gap-4 sm:grid-cols-3">{dest.map((d, i) => <DestinationCard key={d.country} d={d} big={i === 0} />)}</div>
                </Section>
              )}

              <Section title={t('explore.roads')}>
                {roads.length ? (
                  <div className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">{roads.map((r) => <RoadCard key={r.id} r={r} />)}</div>
                ) : <p className="text-slate">{t('explore.noRoads')}</p>}
              </Section>

              {top.length > 0 && (
                <Section title={t('explore.topPlaces')}>
                  <div className="grid gap-3 md:grid-cols-2">{top.map((p, i) => <PlaceTile key={p.id} p={p} rank={i + 1} />)}</div>
                </Section>
              )}

              {photos.length > 0 && <Section title={t('explore.photos')}><PhotoMosaic photos={photos} /></Section>}
            </>
          )}
        </>
      )}
    </div>
  )
}
