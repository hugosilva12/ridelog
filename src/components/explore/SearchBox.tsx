import { Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Photo } from '@/components/ui/Photo'
import { useDb } from '@/hooks/useDb'
import { t } from '@/i18n'
import { PLACE_CATEGORY_LABEL } from '@/lib/labels'
import type { SearchResults } from '@/services/explore'

export function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <Search size={22} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate" />
      <input
        type="search" value={value} onChange={(e) => onChange(e.target.value)} aria-label={t('explore.searchAria')} placeholder={t('explore.search')}
        className="h-16 w-full rounded-full border border-asphalt/10 bg-white pl-14 pr-14 text-lg shadow-card outline-none transition placeholder:text-slate/70 focus:border-orange focus:ring-4 focus:ring-orange/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && <button aria-label={t('explore.clear')} onClick={() => onChange('')} className="absolute right-4 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full hover:bg-asphalt/5"><X size={18} /></button>}
    </div>
  )
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section><h3 className="eyebrow mb-3">{title}</h3><ul className="grid gap-2 sm:grid-cols-2">{children}</ul></section>
)
const Row = ({ to, thumb, title, sub, round }: { to: string; thumb?: string; title: string; sub?: string; round?: boolean }) => (
  <li>
    <Link to={to} className="flex items-center gap-3 rounded-2xl bg-white p-2 pr-4 shadow-card transition hover:-translate-y-0.5">
      <Photo src={thumb} alt={title} className={round ? 'h-14 w-14 shrink-0 rounded-full' : 'h-14 w-14 shrink-0 rounded-xl'} />
      <div className="min-w-0"><div className="truncate font-semibold">{title}</div>{sub && <div className="truncate text-xs text-slate">{sub}</div>}</div>
    </Link>
  </li>
)

export function SearchResultsView({ results, query }: { results: SearchResults; query: string }) {
  const { users, trips } = useDb()
  if (!results.total) return <p className="rounded-3xl bg-sand-light p-8 text-center text-slate">{t('explore.noResults', { q: query })}</p>
  return (
    <div className="space-y-8">
      {results.trips.length > 0 && <Group title={t('explore.g.trips')}>{results.trips.map((x) => <Row key={x.id} to={`/trips/${x.id}`} thumb={x.cover} title={x.title} sub={users.get(x.authorId)?.name} />)}</Group>}
      {results.users.length > 0 && (
        <Group title={t('explore.g.users')}>
          {results.users.map((u) => (
            <li key={u.id}>
              <Link to={`/profile/${u.username}`} className="flex items-center gap-3 rounded-2xl bg-white p-2 pr-4 shadow-card transition hover:-translate-y-0.5">
                <Avatar src={u.avatar} name={u.name} size="lg" />
                <div className="min-w-0"><div className="truncate font-semibold">{u.name}</div><div className="truncate text-xs text-slate">@{u.username}</div></div>
              </Link>
            </li>
          ))}
        </Group>
      )}
      {results.places.length > 0 && <Group title={t('explore.g.places')}>{results.places.map((p) => <Row key={p.id} to={`/places/${p.id}`} thumb={p.photos[0]} title={p.name} sub={`${PLACE_CATEGORY_LABEL[p.category]} · ${p.city}, ${p.country}`} />)}</Group>}
      {results.entries.length > 0 && <Group title={t('explore.g.entries')}>{results.entries.map((e) => <Row key={e.id} to={`/entries/${e.id}`} thumb={e.photos[0]} title={e.title} sub={`${e.placeName} · ${trips.get(e.tripId)?.title ?? ''}`} />)}</Group>}
    </div>
  )
}
