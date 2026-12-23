import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Compass, Home, Map as MapIcon, MessageCircle, Plus, Route, Settings, Bookmark, BarChart3, Star, User, Bike } from 'lucide-react'
import { Suspense } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/components/ui/cn'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { useDb, useMe } from '@/hooks/useDb'
import { useUiStore } from '@/stores/uiStore'
import { t } from '@/i18n'
import { Logo } from './Logo'
import { LangSwitch } from './LangSwitch'
import { QuickAdd } from './QuickAdd'

const NAV = [
  { to: '/feed', labelKey: 'nav.home', icon: Home },
  { to: '/explore', labelKey: 'nav.explore', icon: Compass },
  { to: '/map', labelKey: 'nav.map', icon: MapIcon },
  { to: '/trips', labelKey: 'nav.trips', icon: Route },
  { to: '/garage', labelKey: 'nav.garage', icon: Bike },
  { to: '/reviews', labelKey: 'nav.reviews', icon: Star },
  { to: '/saved', labelKey: 'nav.saved', icon: Bookmark },
  { to: '/statistics', labelKey: 'nav.statistics', icon: BarChart3 },
  { to: '/messages', labelKey: 'nav.messages', icon: MessageCircle },
  { to: '/notifications', labelKey: 'nav.notifications', icon: Bell },
]

export function AppShell() {
  const me = useMe()
  const { data } = useDb()
  const nav = useNavigate()
  const loc = useLocation()
  const setQuick = useUiStore((s) => s.setQuickEntryOpen)
  const unread = data.notifications.filter((n) => n.userId === me?.id && !n.read).length
  const unreadMsgs = data.messages.filter((m) => m.toId === me?.id && !m.read).length
  const fullBleed = loc.pathname === '/map' || /^\/trips\/[^/]+\/map$/.test(loc.pathname)

  return (
    <div className="min-h-dvh bg-paper">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-asphalt/10 bg-paper px-4 py-6 lg:flex">
        <Logo to="/feed" className="px-3" />
        <nav className="mt-8 flex-1 space-y-0.5 overflow-y-auto" aria-label="Main">
          {NAV.map(({ to, labelKey, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn('group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-medium transition', isActive ? 'bg-asphalt text-paper' : 'text-asphalt/75 hover:bg-asphalt/5')}>
              <Icon size={20} />
              <span className="flex-1">{t(labelKey)}</span>
              {to === '/notifications' && unread > 0 && <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-bold text-white">{unread}</span>}
              {to === '/messages' && unreadMsgs > 0 && <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-bold text-white">{unreadMsgs}</span>}
            </NavLink>
          ))}
        </nav>
        <LangSwitch className="mb-3 self-start" />
        <button onClick={() => setQuick(true)} className="mb-3 flex h-12 items-center justify-center gap-2 rounded-full bg-orange font-semibold text-white shadow-[0_10px_24px_-8px_rgb(255_99_46/0.8)] transition hover:bg-orange-dark active:scale-95">
          <Plus size={20} /> {t('nav.logMoment')}
        </button>
        {me && (
          <div className="flex items-center gap-1">
            <NavLink to={`/profile/${me.username}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-2 hover:bg-asphalt/5">
              <Avatar src={me.avatar} name={me.name} size="sm" />
              <div className="min-w-0"><div className="truncate text-sm font-semibold">{me.name}</div><div className="truncate text-xs text-slate">@{me.username}</div></div>
            </NavLink>
            <NavLink to="/settings" aria-label={t('nav.settings')} className="grid h-10 w-10 place-items-center rounded-full hover:bg-asphalt/5"><Settings size={18} /></NavLink>
          </div>
        )}
      </aside>

      {/* Mobile top bar */}
      {!fullBleed && (
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-asphalt/10 bg-paper/90 px-4 backdrop-blur lg:hidden">
          <Logo to="/feed" />
          <div className="flex items-center gap-1">
            <LangSwitch />
            <button aria-label={t('nav.messages')} onClick={() => nav('/messages')} className="relative grid h-10 w-10 place-items-center rounded-full"><MessageCircle size={21} />{unreadMsgs > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-orange" />}</button>
            <button aria-label={t('nav.notifications')} onClick={() => nav('/notifications')} className="relative grid h-10 w-10 place-items-center rounded-full"><Bell size={21} />{unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-orange" />}</button>
          </div>
        </header>
      )}

      <main className="pb-24 lg:ml-64 lg:pb-0">
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <Suspense fallback={<PageSkeleton />}><Outlet /></Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom nav */}
      <nav aria-label="Mobile" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-asphalt/10 bg-paper/95 backdrop-blur lg:hidden">
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center">
          <MobileLink to="/feed" icon={Home} label={t('nav.home')} />
          <MobileLink to="/explore" icon={Compass} label={t('nav.explore')} />
          <button onClick={() => setQuick(true)} aria-label={t('nav.logMoment')} className="mx-auto -mt-6 grid h-14 w-14 place-items-center rounded-full bg-orange text-white shadow-[0_10px_24px_-6px_rgb(255_99_46/0.8)] ring-4 ring-paper transition active:scale-90"><Plus size={28} /></button>
          <MobileLink to="/map" icon={MapIcon} label={t('nav.map')} />
          <MobileLink to={me ? `/profile/${me.username}` : '/login'} icon={User} label={t('nav.profile')} />
        </div>
      </nav>
      <QuickAdd />
    </div>
  )
}

function MobileLink({ to, icon: Icon, label }: { to: string; icon: typeof Home; label: string }) {
  return (
    <NavLink to={to} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-orange' : 'text-slate')}>
      <Icon size={22} />{label}
    </NavLink>
  )
}
