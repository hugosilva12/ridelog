import { t } from '@/i18n'
import { Heart, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/components/ui/cn'
import { useMe } from '@/hooks/useDb'
import { fmtRelative } from '@/lib/format'
import { useDataStore } from '@/stores/dataStore'
import { useUiStore } from '@/stores/uiStore'
import type { Comment, CommentTarget } from '@/types'

function Item({ c, replies, onReply, reply }: { c: Comment; replies: Comment[]; onReply: (c: Comment) => void; reply?: boolean }) {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const toggleLike = useDataStore((s) => s.toggleLike)
  const del = useDataStore((s) => s.deleteComment)
  const author = data.users.find((u) => u.id === c.authorId)
  const likes = data.likes.filter((l) => l.targetType === 'comment' && l.targetId === c.id)
  const liked = !!me && likes.some((l) => l.userId === me.id)
  return (
    <li>
      <div className="flex gap-3">
        <Link to={`/profile/${author?.username ?? ''}`}><Avatar src={author?.avatar} name={author?.name ?? '?'} size={reply ? 'xs' : 'sm'} /></Link>
        <div className="min-w-0 flex-1">
          <div className="rounded-2xl bg-sand-light px-3.5 py-2.5">
            <Link to={`/profile/${author?.username ?? ''}`} className="text-sm font-semibold hover:underline">{author?.name ?? t('post.user')}</Link>
            <p className="whitespace-pre-line break-words text-sm">{c.text}</p>
          </div>
          <div className="mt-1 flex items-center gap-4 px-2 text-xs text-slate">
            <span>{fmtRelative(c.createdAt)}</span>
            <button type="button" aria-pressed={liked} onClick={() => me && toggleLike(me.id, 'comment', c.id)} className={cn('flex items-center gap-1 font-semibold hover:text-asphalt', liked && 'text-orange')}>
              <Heart size={13} className={liked ? 'fill-orange' : ''} />{likes.length > 0 ? likes.length : t('cmt.like')}
            </button>
            {!reply && <button type="button" onClick={() => onReply(c)} className="font-semibold hover:text-asphalt">{t('cmt.reply')}</button>}
            {me?.id === c.authorId && (
              <button type="button" aria-label={t('cmt.delete')} onClick={() => useUiStore.getState().askConfirm({ title: t('cmt.deleteTitle'), message: t('cmt.deleteMsg'), confirmLabel: t('common.delete'), onConfirm: () => del(c.id) })} className="hover:text-red-600"><Trash2 size={13} /></button>
            )}
          </div>
        </div>
      </div>
      {replies.length > 0 && (
        <ul className="ml-12 mt-3 space-y-3">
          {replies.map((r) => <Item key={r.id} c={r} replies={[]} onReply={onReply} reply />)}
        </ul>
      )}
    </li>
  )
}

/** Reusable comment thread (1 level of replies) for posts, trips and entries. */
export function CommentThread({ targetType, targetId }: { targetType: CommentTarget; targetId: string }) {
  const me = useMe()
  const comments = useDataStore((s) => s.data.comments)
  const users = useDataStore((s) => s.data.users)
  const add = useDataStore((s) => s.addComment)
  const [text, setText] = useState('')
  const [parent, setParent] = useState<Comment | null>(null)
  const all = comments.filter((c) => c.targetType === targetType && c.targetId === targetId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const roots = all.filter((c) => !c.parentId || !all.some((x) => x.id === c.parentId))
  const repliesOf = (id: string) => all.filter((c) => c.parentId === id)

  const submit = () => {
    const t = text.trim()
    if (!t || !me) return
    add({ targetType, targetId, authorId: me.id, text: t, parentId: parent?.id })
    setText(''); setParent(null)
  }
  const reply = (c: Comment) => {
    const name = users.find((u) => u.id === c.authorId)?.name.split(' ')[0] ?? ''
    setParent(c); setText(`@${name} `)
  }

  return (
    <div className="space-y-4">
      {roots.length === 0 ? <p className="text-sm text-slate">{t('cmt.empty')}</p> : (
        <ul className="space-y-4">{roots.map((c) => <Item key={c.id} c={c} replies={repliesOf(c.id)} onReply={reply} />)}</ul>
      )}
      {me && (
        <div>
          {parent && <p className="mb-1 px-2 text-xs text-slate">{t('cmt.replyingTo', { name: users.find((u) => u.id === parent.authorId)?.name ?? '' })} · <button type="button" className="font-semibold underline" onClick={() => { setParent(null); setText('') }}>{t('cmt.cancel')}</button></p>}
          <div className="flex items-center gap-3">
            <Avatar src={me.avatar} name={me.name} size="sm" />
            <input
              value={text} onChange={(e) => setText(e.target.value)} aria-label={t('cmt.write')} placeholder={t('cmt.placeholder')}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); submit() } }}
              className="min-w-0 flex-1 rounded-full border border-asphalt/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange focus:ring-4 focus:ring-orange/15"
            />
            <button type="button" aria-label={t('cmt.send')} onClick={submit} disabled={!text.trim()} className="grid h-10 w-10 place-items-center rounded-full bg-orange text-white transition disabled:opacity-40"><Send size={16} /></button>
          </div>
        </div>
      )}
    </div>
  )
}
