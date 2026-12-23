import { AnimatePresence, motion } from 'framer-motion'
import { format, parseISO } from 'date-fns'
import { Bookmark, Heart, MapPin, MessageCircle, MoreHorizontal, Pencil, Route, Share2, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MiniMap } from '@/components/map/MiniMap'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Carousel } from '@/components/ui/Carousel'
import { cn } from '@/components/ui/cn'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useMe } from '@/hooks/useDb'
import { dateLocale, t } from '@/i18n'
import { flagFor, fmtKm } from '@/lib/format'
import { parseTags } from '@/services/feed'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'
import type { Post } from '@/types'
import { CommentThread } from './CommentThread'
import { FollowButton } from './FollowButton'

function EditPostModal({ post, open, onClose }: { post: Post; open: boolean; onClose: () => void }) {
  const update = useDataStore((s) => s.updatePost)
  const [text, setText] = useState(post.text)
  const [tags, setTags] = useState(post.tags.join(', '))
  const [place, setPlace] = useState(post.placeName)
  const [country, setCountry] = useState(post.country)
  const save = () => {
    update(post.id, { text: text.trim(), tags: parseTags(tags), placeName: place.trim(), country: country.trim() })
    toast(t('post.updated'))
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={t('post.edit')}>
      <div className="space-y-4">
        <Field label={t('post.text')}><Textarea value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('post.place')}><Input value={place} onChange={(e) => setPlace(e.target.value)} /></Field>
          <Field label={t('post.country')}><Input value={country} onChange={(e) => setCountry(e.target.value)} /></Field>
        </div>
        <Field label={t('post.tags')} hint={t('post.tagsHint')}><Input value={tags} onChange={(e) => setTags(e.target.value)} /></Field>
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button onClick={save} disabled={!text.trim() && post.photos.length === 0}>{t('common.save')}</Button></div>
      </div>
    </Modal>
  )
}

export function PostCard({ post }: { post: Post }) {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const toggleLike = useDataStore((s) => s.toggleLike)
  const toggleSave = useDataStore((s) => s.toggleSave)
  const deletePost = useDataStore((s) => s.deletePost)
  const [params] = useSearchParams()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [edit, setEdit] = useState(false)
  const [more, setMore] = useState(false)
  const [burst, setBurst] = useState(0)
  const ref = useRef<HTMLElement>(null)
  const highlighted = params.get('post') === post.id

  useEffect(() => {
    if (highlighted) ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [highlighted])

  const author = data.users.find((u) => u.id === post.authorId)
  const trip = post.tripId ? data.trips.find((t) => t.id === post.tripId) : undefined
  const bike = data.motorcycles.find((m) => m.id === (trip?.motorcycleId ?? author?.mainMotorcycleId))
  const likes = data.likes.filter((l) => l.targetType === 'post' && l.targetId === post.id)
  const commentCount = data.comments.filter((c) => c.targetType === 'post' && c.targetId === post.id).length
  const liked = !!me && likes.some((l) => l.userId === me.id)
  const saved = !!me && data.saves.some((s) => s.userId === me.id && s.postId === post.id)
  const own = !!me && me.id === post.authorId
  const long = post.text.length > 220
  let when = post.localDateTime
  try { when = format(parseISO(post.localDateTime), 'd MMM yyyy · HH:mm', { locale: dateLocale() }) } catch { /* keep raw */ }

  const share = async () => {
    const url = `${location.origin}/feed?post=${post.id}`
    try {
      if (navigator.share) await navigator.share({ title: t('post.shareTitle', { name: author?.name ?? 'RideLog' }), text: post.text.slice(0, 100), url })
      else { await navigator.clipboard.writeText(url); toast(t('post.linkCopied')) }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast(t('post.shareFail'), 'error')
    }
  }
  const like = () => { if (!me) return; if (!liked) setBurst((b) => b + 1); toggleLike(me.id, 'post', post.id) }

  return (
    <motion.article
      ref={ref} id={`post-${post.id}`} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      className={cn('overflow-hidden rounded-[2rem] bg-white shadow-card transition-shadow', highlighted && 'ring-4 ring-orange/60')}
    >
      <header className="flex items-start gap-3 p-4 sm:p-5">
        <Link to={`/profile/${author?.username ?? ''}`}><Avatar src={author?.avatar} name={author?.name ?? '?'} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <Link to={`/profile/${author?.username ?? ''}`} className="font-semibold hover:underline">{author?.name ?? t('post.user')}</Link>
            {bike && <span className="text-xs text-slate">{bike.brand} {bike.model}</span>}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate">
            {(post.placeName || post.country) && <span className="inline-flex items-center gap-1"><MapPin size={12} className="text-orange" />{[post.placeName, post.country].filter(Boolean).join(', ')} {flagFor(post.country)}</span>}
            <time dateTime={post.localDateTime}>{when}</time>
            {post.tripDay != null && post.tripId && <Link to={`/trips/${post.tripId}`} className="font-semibold text-forest hover:underline">{t('post.tripDay', { n: post.tripDay })}</Link>}
          </div>
        </div>
        {!own && author && <FollowButton userId={author.id} />}
        {own && (
          <div className="relative">
            <button type="button" aria-label={t('post.more')} aria-expanded={menu} onClick={() => setMenu((v) => !v)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-asphalt/5"><MoreHorizontal size={20} /></button>
            {menu && (
              <>
                <button type="button" aria-label={t('post.closeMenu')} className="fixed inset-0 z-10 cursor-default" onClick={() => setMenu(false)} />
                <div className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-2xl bg-white py-1 text-sm shadow-lift ring-1 ring-asphalt/10">
                  <button type="button" className="flex w-full items-center gap-2 px-4 py-2.5 hover:bg-sand-light" onClick={() => { setMenu(false); setEdit(true) }}><Pencil size={15} />{t('common.edit')}</button>
                  <button type="button" className="flex w-full items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-sand-light" onClick={() => { setMenu(false); useUiStore.getState().askConfirm({ title: t('post.deleteTitle'), message: t('post.deleteMsg'), confirmLabel: t('common.delete'), onConfirm: () => { deletePost(post.id); toast(t('post.deleted')) } }) }}><Trash2 size={15} />{t('common.delete')}</button>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      {post.photos.length > 0 && <Carousel photos={post.photos} alt={t('post.altBy', { name: author?.name ?? '' })} aspect="aspect-[4/5] sm:aspect-[4/3]" />}

      <div className="space-y-3 p-4 sm:p-5">
        {post.distanceKm != null && post.distanceKm > 0 && (
          <div className="flex items-baseline gap-2"><Route size={18} className="self-center text-orange" /><span className="font-display text-4xl font-bold leading-none">{fmtKm(post.distanceKm)}</span><span className="text-xs font-semibold uppercase tracking-widest text-slate">{t('post.travelled')}</span></div>
        )}
        {post.text && (
          <p className="whitespace-pre-line break-words text-[15px] leading-relaxed">
            {long && !more ? `${post.text.slice(0, 220).trimEnd()}… ` : post.text}
            {long && <button type="button" onClick={() => setMore((v) => !v)} className="font-semibold text-orange"> {more ? t('post.readLess') : t('post.readMore')}</button>}
          </p>
        )}
        {post.lat != null && post.lng != null && <MiniMap lat={post.lat} lng={post.lng} className="h-36 w-full rounded-2xl" />}
        {post.tags.length > 0 && <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-medium text-forest">{post.tags.map((t) => <span key={t}>#{t}</span>)}</div>}

        <div className="flex items-center gap-1 border-t border-asphalt/10 pt-3">
          <button type="button" onClick={like} aria-pressed={liked} aria-label={liked ? t('post.unlike') : t('post.like')} className="relative flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-asphalt/5">
            <motion.span key={burst} animate={burst ? { scale: [1, 1.5, 1] } : undefined} transition={{ duration: 0.35 }} className="inline-flex"><Heart size={20} className={liked ? 'fill-orange text-orange' : ''} /></motion.span>
            {likes.length}
          </button>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={t('post.comments')} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-asphalt/5"><MessageCircle size={20} />{commentCount}</button>
          <button type="button" onClick={() => void share()} aria-label={t('post.share')} className="grid h-10 w-10 place-items-center rounded-full hover:bg-asphalt/5"><Share2 size={19} /></button>
          <button type="button" onClick={() => me && toggleSave(me.id, post.id)} aria-pressed={saved} aria-label={saved ? t('post.unsave') : t('post.save')} className="ml-auto grid h-10 w-10 place-items-center rounded-full hover:bg-asphalt/5"><Bookmark size={20} className={saved ? 'fill-asphalt' : ''} /></button>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="pt-2"><CommentThread targetType="post" targetId={post.id} /></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {own && edit && <EditPostModal post={post} open={edit} onClose={() => setEdit(false)} />}
    </motion.article>
  )
}
