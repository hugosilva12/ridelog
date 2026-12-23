import { Bookmark } from 'lucide-react'
import { PostCard } from '@/components/feed/PostCard'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { useDataStore } from '@/stores/dataStore'
import type { Post } from '@/types'

export default function Saved() {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const posts = data.saves
    .filter((s) => s.userId === me?.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((s) => data.posts.find((p) => p.id === s.postId))
    .filter((p): p is Post => !!p)
  return (
    <div className="mx-auto max-w-[640px] space-y-5 px-4 py-6 sm:px-8 sm:py-10">
      <p className="eyebrow">{t('saved.eyebrow')}</p>
      <h1 className="display-lg">{t('saved.title')}</h1>
      {posts.length === 0 ? (
        <EmptyState icon={<Bookmark size={28} />} title={t('saved.emptyTitle')} text={t('saved.emptyText')} action={<ButtonLink to="/feed">{t('saved.goFeed')}</ButtonLink>} />
      ) : posts.map((p) => <PostCard key={p.id} post={p} />)}
    </div>
  )
}
