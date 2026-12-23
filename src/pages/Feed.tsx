import { Newspaper, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { ComposerModal, ComposerPrompt } from '@/components/feed/Composer'
import { FollowButton } from '@/components/feed/FollowButton'
import { PostCard } from '@/components/feed/PostCard'
import { useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { fmtKm, todayISO, tripDay } from '@/lib/format'
import { feedPosts, trendingTags, type FeedFilter } from '@/services/feed'
import { entriesOf } from '@/services/queries'
import { useDataStore } from '@/stores/dataStore'
import { useUiStore } from '@/stores/uiStore'

const FILTERS: { id: FeedFilter; key: string }[] = [
  { id: 'para-ti', key: 'feed.f.forYou' }, { id: 'a-seguir', key: 'feed.f.following' }, { id: 'recentes', key: 'feed.f.recent' }, { id: 'populares', key: 'feed.f.popular' },
]

function Side() {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const setQuick = useUiStore((s) => s.setQuickEntryOpen)
  const suggested = useMemo(() => {
    const following = new Set(data.follows.filter((f) => f.followerId === me?.id).map((f) => f.followeeId))
    return data.users.filter((u) => u.id !== me?.id && !following.has(u.id)).slice(0, 4)
  }, [data, me?.id])
  const ongoing = data.trips.filter((x) => x.status === 'ongoing' && x.visibility === 'public' && x.authorId !== me?.id).slice(0, 4)
  const mine = data.trips.find((x) => x.authorId === me?.id && x.status === 'ongoing')
  const tags = trendingTags(data, 8)
  const mineEntries = mine ? entriesOf(data, mine.id) : []
  return (
    <aside className="hidden w-80 shrink-0 space-y-5 xl:block">
      {mine && (
        <section className="rounded-[2rem] bg-asphalt p-5 text-paper">
          <p className="eyebrow text-orange">{t('feed.yourTrip')}</p>
          <Link to={`/trips/${mine.id}`} className="mt-1 block font-display text-2xl font-bold uppercase leading-tight hover:text-orange">{mine.title}</Link>
          <p className="mt-1 text-sm text-sand/80">{t('feed.tripSummary', { day: tripDay(mine.startDate, todayISO()), n: mineEntries.length, km: fmtKm(mineEntries.reduce((s, e) => s + e.distanceKm, 0)) })}</p>
          <Button className="mt-4 w-full" onClick={() => setQuick(true)}>{t('feed.logMoment')}</Button>
        </section>
      )}
      <section className="rounded-[2rem] bg-white p-5 shadow-card">
        <h3 className="text-xl font-bold">{t('feed.suggested')}</h3>
        {suggested.length === 0 ? <p className="mt-2 text-sm text-slate">{t('feed.followingAll')}</p> : (
          <ul className="mt-3 space-y-3">
            {suggested.map((u) => (
              <li key={u.id} className="flex items-center gap-3">
                <Link to={`/profile/${u.username}`} className="flex min-w-0 flex-1 items-center gap-3"><Avatar src={u.avatar} name={u.name} /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{u.name}</span><span className="block truncate text-xs text-slate">@{u.username}</span></span></Link>
                <FollowButton userId={u.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {ongoing.length > 0 && (
        <section className="rounded-[2rem] bg-white p-5 shadow-card">
          <h3 className="text-xl font-bold">{t('feed.ongoing')}</h3>
          <ul className="mt-3 space-y-2">
            {ongoing.map((x) => <li key={x.id}><Link to={`/trips/${x.id}`} className="block rounded-2xl bg-sand-light px-4 py-3 text-sm font-semibold hover:bg-sand">{x.title}<span className="block text-xs font-normal text-slate">{data.users.find((u) => u.id === x.authorId)?.name}</span></Link></li>)}
          </ul>
        </section>
      )}
      {tags.length > 0 && (
        <section className="rounded-[2rem] bg-white p-5 shadow-card">
          <h3 className="text-xl font-bold">{t('feed.trending')}</h3>
          <div className="mt-3 flex flex-wrap gap-2">{tags.map((x) => <Chip key={x.tag}>#{x.tag} <span className="text-slate">{x.count}</span></Chip>)}</div>
        </section>
      )}
    </aside>
  )
}

export default function Feed() {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<FeedFilter>('para-ti')
  const [loading, setLoading] = useState(false)
  const [compose, setCompose] = useState(params.get('compose') === '1')

  useEffect(() => {
    if (params.get('compose') === '1') {
      setCompose(true)
      const p = new URLSearchParams(params); p.delete('compose'); setParams(p, { replace: true })
    }
  }, [params, setParams])

  const change = (f: FeedFilter) => {
    if (f === filter) return
    setFilter(f); setLoading(true)
    setTimeout(() => setLoading(false), 250)
  }
  const posts = useMemo(() => feedPosts(data, me?.id, filter), [data, me?.id, filter])
  const highlightId = params.get('post')
  const shown = useMemo(() => (highlightId && !posts.some((p) => p.id === highlightId) ? [...data.posts.filter((p) => p.id === highlightId), ...posts] : posts), [posts, highlightId, data.posts])

  return (
    <div className="mx-auto flex max-w-[1100px] justify-center gap-8 px-4 py-6 sm:px-8 sm:py-10">
      <div className="w-full min-w-0 max-w-[640px] space-y-5">
        <h1 className="display-lg">{t('feed.title')}</h1>
        <ComposerPrompt onOpen={() => setCompose(true)} />
        <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label={t('feed.filtersLabel')}>
          {FILTERS.map((f) => <Chip key={f.id} active={filter === f.id} onClick={() => change(f.id)}>{t(f.key)}</Chip>)}
        </div>
        {loading ? (
          <div className="space-y-5" role="status" aria-label={t('common.loading')}>{[0, 1].map((i) => <Skeleton key={i} className="h-96 w-full rounded-[2rem]" />)}</div>
        ) : shown.length === 0 ? (
          filter === 'a-seguir' ? (
            <EmptyState icon={<UserPlus size={28} />} title={t('feed.noFollowTitle')} text={t('feed.noFollowText')} action={<Button onClick={() => change('para-ti')}>{t('feed.seeSuggestions')}</Button>} />
          ) : (
            <EmptyState icon={<Newspaper size={28} />} title={t('feed.emptyTitle')} text={t('feed.emptyText')} action={<Button onClick={() => setCompose(true)}>{t('post.compose')}</Button>} />
          )
        ) : (
          shown.map((p) => <PostCard key={p.id} post={p} />)
        )}
        {filter === 'a-seguir' && shown.length === 0 && <div className="text-center xl:hidden"><ButtonLink to="/explore" variant="outline">{t('feed.explore')}</ButtonLink></div>}
      </div>
      <Side />
      <ComposerModal open={compose} onClose={() => setCompose(false)} />
    </div>
  )
}
