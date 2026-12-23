import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FollowButton } from '@/components/feed/FollowButton'
import { Avatar } from '@/components/ui/Avatar'
import { Modal } from '@/components/ui/Modal'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { useDb } from '@/hooks/useDb'
import { t } from '@/i18n'
import { fmtKm, fmtNum, flagFor } from '@/lib/format'
import { PLACE_CATEGORY_LABEL } from '@/lib/labels'
import type { CommunityPhoto, Destination, PlaceWithRating, RoadInfo, SuggestedRider } from '@/services/explore'
import { bikeTypeLabel, bikeTypeOf } from '@/services/explore'

export function Section({ title, eyebrow, children, action }: { title: string; eyebrow?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5 }} className="mt-14">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 className="display-lg">{title}</h2></div>
        {action}
      </div>
      {children}
    </motion.section>
  )
}

export function RiderCard({ r }: { r: SuggestedRider }) {
  return (
    <div className="relative w-72 shrink-0 snap-start overflow-hidden rounded-[2rem] bg-white shadow-card sm:w-auto">
      <Link to={`/profile/${r.user.username}`}>
        <Photo src={r.cover} alt="" className="h-28 w-full" />
        <Avatar src={r.user.avatar} name={r.user.name} size="lg" ring className="relative -mt-8 ml-5" />
      </Link>
      <div className="p-5 pt-2">
        <Link to={`/profile/${r.user.username}`} className="block text-3xl font-bold leading-none hover:text-orange"><h3>{r.user.name}</h3></Link>
        <p className="mt-1 text-sm text-slate">@{r.user.username}</p>
        {r.bike && <p className="mt-2 truncate text-sm font-medium">{r.bike.brand} {r.bike.model} <span className="text-slate">· {bikeTypeLabel(bikeTypeOf(r.bike))}</span></p>}
        <div className="mt-3 flex gap-4 font-display text-lg font-semibold uppercase"><span>{fmtKm(r.km)}</span><span className="text-slate">{t('explore.tripsN', { n: r.trips })}</span></div>
        <div className="mt-4 flex items-center justify-between"><span className="text-xs text-slate">{t('explore.followers', { n: r.followers })}</span><FollowButton userId={r.user.id} /></div>
      </div>
    </div>
  )
}

export function DestinationCard({ d, big }: { d: Destination; big?: boolean }) {
  return (
    <Link to={`/map?country=${encodeURIComponent(d.country)}`} className={`group relative block overflow-hidden rounded-[2rem] bg-asphalt ${big ? 'sm:row-span-2' : ''}`}>
      <Photo src={d.photo} alt={d.country} className={`w-full transition duration-700 group-hover:scale-105 ${big ? 'aspect-[4/5] sm:h-full sm:aspect-auto' : 'aspect-[4/3]'}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-asphalt/90 via-transparent to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-paper">
        <div className="text-2xl">{flagFor(d.country)}</div>
        <h3 className="text-4xl font-bold leading-none text-paper">{d.country}</h3>
        <p className="mt-1 text-sm text-sand">{t('explore.tripsN', { n: d.trips })} · {t('explore.placesN', { n: d.places })}</p>
      </div>
    </Link>
  )
}

const Bar = ({ label, v }: { label: string; v: number }) => (
  <div className="flex items-center gap-2 text-xs"><span className="w-20 shrink-0 text-slate">{label}</span><div className="h-1.5 flex-1 rounded-full bg-asphalt/10"><div className="h-full rounded-full bg-forest" style={{ width: `${(v / 5) * 100}%` }} /></div><b className="w-6 text-right">{v ? v.toFixed(1) : '—'}</b></div>
)

export function RoadCard({ r }: { r: RoadInfo }) {
  return (
    <Link to={`/places/${r.id}`} className="group block w-72 shrink-0 snap-start overflow-hidden rounded-[2rem] bg-white shadow-card transition hover:-translate-y-1 sm:w-auto">
      <Photo src={r.photos[0]} alt={r.name} className="aspect-[16/10] w-full transition duration-700 group-hover:scale-105" />
      <div className="space-y-2 p-5">
        <h3 className="text-3xl font-bold leading-none">{r.name}</h3>
        <p className="text-xs text-slate">{r.city}, {r.country}</p>
        <div className="flex items-center gap-2"><Stars value={r.avg} size={14} /><span className="text-xs text-slate">{t('explore.reviewsN', { n: r.count })}</span></div>
        <Bar label={t('explore.roadQuality')} v={r.roadQuality} /><Bar label={t('explore.difficulty')} v={r.difficulty} /><Bar label={t('explore.scenic')} v={r.scenic} />
      </div>
    </Link>
  )
}

export function PlaceTile({ p, rank }: { p: PlaceWithRating; rank: number }) {
  return (
    <Link to={`/places/${p.id}`} className="group flex items-center gap-4 rounded-3xl bg-white p-3 pr-5 shadow-card transition hover:-translate-y-0.5">
      <span className="font-display text-5xl font-bold text-orange/30 group-hover:text-orange">{rank}</span>
      <Photo src={p.photos[0]} alt={p.name} className="h-20 w-20 shrink-0 rounded-2xl" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-2xl font-bold leading-tight">{p.name}</h3>
        <p className="truncate text-xs text-slate">{PLACE_CATEGORY_LABEL[p.category]} · {p.city}</p>
        <div className="mt-1 flex items-center gap-2"><Stars value={p.avg} size={13} /><span className="text-xs font-semibold">{fmtNum(p.avg, 1)}</span></div>
      </div>
    </Link>
  )
}

/** Masonry-ish mosaic with lightbox. */
export function PhotoMosaic({ photos }: { photos: CommunityPhoto[] }) {
  const { users } = useDb()
  const [open, setOpen] = useState<CommunityPhoto | null>(null)
  return (
    <>
      <div className="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <button key={p.id} aria-label={`${t('explore.photoOpen')}: ${p.title}`} onClick={() => setOpen(p)} className={`group relative overflow-hidden rounded-3xl ${i % 7 === 0 ? 'row-span-2 col-span-2 sm:col-span-1' : i % 5 === 3 ? 'sm:col-span-2' : ''}`}>
            <Photo src={p.src} alt={p.title} className="h-full w-full transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-asphalt/80 to-transparent p-3 text-left text-xs font-medium text-paper opacity-0 transition group-hover:opacity-100">{p.placeName}</span>
          </button>
        ))}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.placeName || open?.title || ''} wide>
        {open && (
          <div>
            <Photo src={open.src} alt={open.title} className="max-h-[60dvh] w-full rounded-3xl" />
            <p className="mt-4 font-semibold">{open.title}</p>
            <p className="text-sm text-slate">{flagFor(open.country)} {open.placeName}, {open.country} · {t('explore.photoBy', { name: users.get(open.authorId)?.name ?? '' })}</p>
            <Link to={open.href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-orange hover:underline">{t('explore.photoView')} <ArrowUpRight size={14} /></Link>
          </div>
        )}
      </Modal>
    </>
  )
}
