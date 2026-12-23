import { AtSign, Bell, Heart, MessageCircle, Reply, Route, UserPlus } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { cn } from '@/components/ui/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { fmtRelative } from '@/lib/format'
import { groupBucket, type NotifGroup } from '@/services/feed'
import { useDataStore } from '@/stores/dataStore'
import type { Notification, NotificationType } from '@/types'

const icons: Record<NotificationType, ReactNode> = {
  like: <Heart size={14} />, comment: <MessageCircle size={14} />, follow: <UserPlus size={14} />, reply: <Reply size={14} />, trip: <Route size={14} />, mention: <AtSign size={14} />,
}
const groupKey: Record<NotifGroup, string> = { Hoje: 'notif.g.today', 'Esta semana': 'notif.g.week', Antes: 'notif.g.before' }

export default function Notifications() {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const markRead = useDataStore((s) => s.markNotificationRead)
  const markAll = useDataStore((s) => s.markAllNotificationsRead)
  const nav = useNavigate()
  const mine = useMemo(() => data.notifications.filter((n) => n.userId === me?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.notifications, me?.id])
  const unread = mine.filter((n) => !n.read).length
  const groups = (['Hoje', 'Esta semana', 'Antes'] as NotifGroup[]).map((g) => ({ g, items: mine.filter((n) => groupBucket(n.createdAt) === g) })).filter((x) => x.items.length)

  const open = (n: Notification) => {
    markRead(n.id)
    const id = n.targetId
    if (n.targetType === 'post' && id) nav(`/feed?post=${id}`)
    else if (n.targetType === 'trip' && id) nav(`/trips/${id}`)
    else if (n.targetType === 'entry' && id) nav(`/entries/${id}`)
    else if (n.targetType === 'user') { const u = data.users.find((x) => x.id === (id ?? n.actorId)); if (u) nav(`/profile/${u.username}`) }
    else if (n.targetType === 'review' && id) { const r = data.reviews.find((x) => x.id === id); if (r) nav(`/places/${r.placeId}`) }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-8 sm:py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div><p className="eyebrow">{t('notif.eyebrow')}</p><h1 className="display-lg">{t('notif.title')}</h1></div>
        {unread > 0 && <Button variant="outline" size="sm" onClick={() => me && markAll(me.id)}>{t('notif.markAll')}</Button>}
      </div>
      {mine.length === 0 ? (
        <EmptyState icon={<Bell size={28} />} title={t('notif.emptyTitle')} text={t('notif.emptyText')} />
      ) : (
        <div className="space-y-8">
          {groups.map(({ g, items }) => (
            <section key={g}>
              <h2 className="mb-3 text-xl font-bold text-slate">{t(groupKey[g])}</h2>
              <ul className="overflow-hidden rounded-[2rem] bg-white shadow-card">
                {items.map((n) => {
                  const actor = data.users.find((u) => u.id === n.actorId)
                  return (
                    <li key={n.id} className="border-b border-asphalt/5 last:border-0">
                      <button type="button" onClick={() => open(n)} className={cn('flex w-full items-center gap-4 px-4 py-4 text-left transition hover:bg-sand-light sm:px-5', !n.read && 'bg-orange/5')}>
                        <span className="relative">
                          <Avatar src={actor?.avatar} name={actor?.name ?? '?'} />
                          <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-asphalt text-paper ring-2 ring-white">{icons[n.type]}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm"><strong>{actor?.name ?? t('notif.someone')}</strong> {notifText(n.text)}</span>
                          <span className="block text-xs text-slate">{fmtRelative(n.createdAt)}</span>
                        </span>
                        {!n.read && <span aria-label={t('notif.unread')} className="h-2.5 w-2.5 shrink-0 rounded-full bg-orange" />}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

const CANON: Record<string, string> = {
  'gostou da tua publicação.': 'notifText.like', 'liked your post.': 'notifText.like',
  'comentou a tua publicação.': 'notifText.comment', 'commented on your post.': 'notifText.comment',
  'respondeu ao teu comentário.': 'notifText.reply', 'replied to your comment.': 'notifText.reply',
  'começou a seguir-te.': 'notifText.follow', 'started following you.': 'notifText.follow',
  'liked your comment.': 'notifText.likeComment', 'liked your log entry.': 'notifText.likeEntry',
  'mentioned you in a comment.': 'notifText.mention',
}
const PREFIX: [string, string][] = [['commented:', 'notifText.commented'], ['replied:', 'notifText.replied'], ['comentou:', 'notifText.commented'], ['respondeu:', 'notifText.replied']]
/** System phrases are stored in the seed language; translate them at display time. User quotes stay as written. */
const notifText = (text: string) => {
  if (CANON[text]) return t(CANON[text])
  const p = PREFIX.find(([k]) => text.startsWith(k))
  return p ? `${t(p[1])}${text.slice(p[0].length)}` : text
}
