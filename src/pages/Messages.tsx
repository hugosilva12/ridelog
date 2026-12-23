import { format, parseISO } from 'date-fns'
import { ArrowLeft, MessageSquarePlus, Send } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { cn } from '@/components/ui/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { fmtRelative } from '@/lib/format'
import { conversationsOf } from '@/services/feed'
import { useDataStore } from '@/stores/dataStore'

export default function Messages() {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const send = useDataStore((s) => s.sendMessage)
  const markRead = useDataStore((s) => s.markConversationRead)
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState('')
  const [picker, setPicker] = useState(false)
  const [q, setQ] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const withId = params.get('with')
  const other = data.users.find((u) => u.id === withId && u.id !== me?.id)
  const convs = useMemo(() => (me ? conversationsOf(data, me.id) : []), [data, me])
  const thread = useMemo(
    () => (me && other ? data.messages.filter((m) => (m.fromId === me.id && m.toId === other.id) || (m.fromId === other.id && m.toId === me.id)).sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : []),
    [data.messages, me, other],
  )
  const unreadHere = thread.filter((m) => m.toId === me?.id && !m.read).length

  useEffect(() => { if (me && other && unreadHere > 0) markRead(me.id, other.id) }, [me, other, unreadHere, markRead])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [thread.length, other?.id])

  const open = (id: string | null) => { const p = new URLSearchParams(params); if (id) p.set('with', id); else p.delete('with'); setParams(p) }
  const submit = () => {
    const v = text.trim()
    if (!v || !me || !other) return
    send(me.id, other.id, v); setText('')
  }
  const candidates = useMemo(() => {
    const following = new Set(data.follows.filter((f) => f.followerId === me?.id).map((f) => f.followeeId))
    return data.users.filter((u) => u.id !== me?.id && (u.name + u.username).toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(following.has(b.id)) - Number(following.has(a.id)) || a.name.localeCompare(b.name))
  }, [data, me, q])

  return (
    <div className="flex h-[calc(100dvh-8rem)] overflow-hidden bg-paper lg:h-dvh">
      <div className={cn('flex h-full w-full flex-col bg-white lg:w-80 lg:shrink-0 lg:border-r lg:border-asphalt/10', other && 'hidden lg:flex')}>
        <div className="flex items-center justify-between p-4">
          <h1 className="text-3xl font-bold">{t('msg.title')}</h1>
          <Button size="sm" variant="outline" icon={<MessageSquarePlus size={16} />} onClick={() => setPicker(true)}>{t('msg.new')}</Button>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {convs.length === 0 && <li className="p-6 text-center text-sm text-slate">{t('msg.none')}</li>}
          {convs.map((c) => {
            const u = data.users.find((x) => x.id === c.otherId)
            return (
              <li key={c.otherId}>
                <button type="button" onClick={() => open(c.otherId)} className={cn('flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sand-light', c.otherId === other?.id && 'bg-sand-light')}>
                  <Avatar src={u?.avatar} name={u?.name ?? '?'} />
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2"><span className={cn('truncate text-sm', c.unread ? 'font-bold' : 'font-semibold')}>{u?.name}</span><span className="shrink-0 text-xs text-slate">{fmtRelative(c.lastAt)}</span></span>
                    <span className={cn('block truncate text-sm', c.unread ? 'font-semibold text-asphalt' : 'text-slate')}>{c.lastFromMe && t('msg.you')}{c.lastText}</span>
                  </span>
                  {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1.5 text-xs font-bold text-white">{c.unread}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {other ? (
        <div className="flex h-full min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-asphalt/10 bg-white p-3">
            <button type="button" aria-label={t('msg.backToList')} onClick={() => open(null)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-asphalt/5 lg:hidden"><ArrowLeft size={20} /></button>
            <Avatar src={other.avatar} name={other.name} size="sm" />
            <div><p className="text-sm font-semibold leading-tight">{other.name}</p><p className="text-xs text-slate">@{other.username}</p></div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-4" aria-live="polite">
            {thread.length === 0 && <p className="py-10 text-center text-sm text-slate">{t('msg.sayHi', { name: other.name.split(' ')[0] ?? '' })}</p>}
            {thread.map((m) => {
              const mineMsg = m.fromId === me?.id
              return (
                <div key={m.id} className={cn('flex', mineMsg ? 'justify-end' : 'justify-start')}>
                  <div className={cn('max-w-[80%] rounded-3xl px-4 py-2.5 text-sm', mineMsg ? 'rounded-br-md bg-asphalt text-paper' : 'rounded-bl-md bg-white shadow-card')}>
                    <p className="whitespace-pre-line break-words">{m.text}</p>
                    <p className={cn('mt-0.5 text-[10px]', mineMsg ? 'text-sand/60' : 'text-slate')}>{format(parseISO(m.createdAt), 'HH:mm')}</p>
                  </div>
                </div>
              )
            })}
            <div ref={endRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); submit() }} className="flex items-center gap-2 border-t border-asphalt/10 bg-white p-3">
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('msg.placeholder')} aria-label={t('msg.label')} className="rounded-full" />
            <button type="submit" aria-label={t('msg.send')} disabled={!text.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-orange text-white disabled:opacity-40"><Send size={18} /></button>
          </form>
        </div>
      ) : (
        <div className="hidden flex-1 place-items-center lg:grid"><EmptyState icon={<Send size={26} />} title={t('msg.yourTitle')} text={t('msg.yourText')} /></div>
      )}

      <Modal open={picker} onClose={() => setPicker(false)} title={t('msg.newConv')}>
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('msg.search')} aria-label={t('msg.search')} />
        <ul className="mt-3 max-h-80 divide-y divide-asphalt/10 overflow-y-auto">
          {candidates.map((u) => (
            <li key={u.id}><button type="button" className="flex w-full items-center gap-3 py-3 text-left" onClick={() => { setPicker(false); open(u.id) }}><Avatar src={u.avatar} name={u.name} /><span><span className="block font-semibold">{u.name}</span><span className="text-sm text-slate">@{u.username}</span></span></button></li>
          ))}
        </ul>
      </Modal>
    </div>
  )
}
