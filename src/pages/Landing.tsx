import { t } from '@/i18n'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Map as MapIcon, Users, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LangSwitch } from '@/components/layout/LangSwitch'
import { Logo } from '@/components/layout/Logo'
import { PointsMap } from '@/components/map/PointsMap'
import { TripCard } from '@/components/trips/TripCard'
import { Avatar } from '@/components/ui/Avatar'
import { ButtonLink } from '@/components/ui/Button'
import { Photo } from '@/components/ui/Photo'
import { Stars } from '@/components/ui/Stars'
import { useDb } from '@/hooks/useDb'
import { photo } from '@/lib/photos'
import { flagFor, fmtKm } from '@/lib/format'
import { lastEntry, publicTrips, topPlaces, userStats } from '@/services/queries'
import { useAuthStore } from '@/stores/authStore'

const fade = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.6 } }

export default function Landing() {
  const { data, users } = useDb()
  const logged = !!useAuthStore((s) => s.userId)
  const trips = publicTrips(data)
  const featured = [...trips].sort((a, b) => (b.status === 'ongoing' ? 1 : 0) - (a.status === 'ongoing' ? 1 : 0)).slice(0, 3)
  const points = trips.map((t) => ({ t, e: lastEntry(data, t.id) })).filter((x) => x.e).map(({ t, e }) => ({
    id: t.id, lat: e!.lat, lng: e!.lng, title: t.title, subtitle: `${users.get(t.authorId)?.name ?? ''} · ${e!.city}, ${e!.country}`, photo: t.cover, href: `/trips/${t.id}`, color: t.status === 'ongoing' ? '#FF632E' : '#344D41',
  }))
  const riders = data.users.slice(0, 5)
  const places = topPlaces(data, 4)

  return (
    <div className="bg-paper">
      {/* HERO */}
      <section className="relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-asphalt text-paper">
        <motion.div initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: 'easeOut' }} className="absolute inset-0 -z-10">
          <Photo src={photo('hero', 0)} alt={t('landing.heroImgAlt')} className="h-full w-full" eager />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-asphalt via-asphalt/35 to-asphalt/55" />
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo light />
          <nav className="hidden items-center gap-8 text-sm font-medium text-paper/85 md:flex" aria-label="Secções">
            <a href="#viagens" className="hover:text-orange">{t('landing.navTrips')}</a><a href="#mapa" className="hover:text-orange">{t('landing.navMap')}</a><a href="#riders" className="hover:text-orange">{t('landing.navCommunity')}</a><a href="#como" className="hover:text-orange">{t('landing.navHow')}</a>
          </nav>
          <div className="flex items-center gap-3"><LangSwitch dark />
          <ButtonLink to={logged ? '/feed' : '/login'} variant="light" size="sm">{logged ? t('landing.openApp') : t('landing.signIn')}</ButtonLink></div>
        </header>
        <div className="mx-auto mt-auto w-full max-w-7xl px-5 pb-16 pt-24 sm:px-8 sm:pb-24">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="eyebrow mb-5">Every road tells a story</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }} className="display-xl max-w-5xl">
            {t('landing.h1a')}<br /><span className="text-orange">{t('landing.h1b')}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-6 max-w-xl text-lg text-paper/85 sm:text-xl">
            {t('landing.sub')}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="mt-9 flex flex-wrap gap-3">
            <ButtonLink to="/register" size="lg" icon={<ArrowRight size={20} />}>{t('landing.start')}</ButtonLink>
            <ButtonLink to="/explore" size="lg" variant="outline" className="border-paper/40 text-paper hover:border-paper hover:bg-white/10">{t('landing.explore')}</ButtonLink>
          </motion.div>
        </div>
      </section>

      {/* VIAGENS EM DESTAQUE */}
      <section id="viagens" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <motion.div {...fade} className="mb-10 flex items-end justify-between gap-6">
          <div><p className="eyebrow">{t('landing.featured')}</p><h2 className="display-lg mt-2">{t('landing.featuredTitle').split('|').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</h2></div>
          <Link to="/explore" className="hidden items-center gap-1 font-semibold text-orange sm:flex">{t('landing.seeAll')} <ArrowRight size={16} /></Link>
        </motion.div>
        <div className="grid gap-6 md:grid-cols-3">
          {featured.map((t, i) => <motion.div key={t.id} {...fade} transition={{ duration: 0.6, delay: i * 0.1 }}><TripCard trip={t} tall /></motion.div>)}
        </div>
      </section>

      {/* MAPA */}
      <section id="mapa" className="bg-asphalt py-24 text-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.5fr]">
          <motion.div {...fade}>
            <p className="eyebrow">{t('landing.mapEyebrow')}</p>
            <h2 className="display-lg mt-2">{t('landing.mapTitle').split('|').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</h2>
            <p className="mt-5 max-w-md text-paper/75">{t('landing.mapText')}</p>
            <div className="mt-6 flex gap-6 font-display text-xl font-semibold uppercase">
              <span><span className="text-4xl text-orange">{trips.length}</span> {t('landing.trips')}</span><span><span className="text-4xl text-orange">{data.users.length}</span> {t('landing.riders')}</span>
            </div>
          </motion.div>
          <motion.div {...fade} className="overflow-hidden rounded-[2rem] shadow-lift"><PointsMap points={points} className="h-[420px] w-full sm:h-[500px]" /></motion.div>
        </div>
      </section>

      {/* RIDERS */}
      <section id="riders" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <motion.div {...fade}><p className="eyebrow">{t('landing.ridersEyebrow')}</p><h2 className="display-lg mt-2">{t('landing.ridersTitle')}</h2></motion.div>
        <div className="scrollbar-none -mx-5 mt-10 flex snap-x gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0">
          {riders.map((u) => {
            const st = userStats(data, u.id)
            const bike = u.mainMotorcycleId ? data.motorcycles.find((m) => m.id === u.mainMotorcycleId) : undefined
            return (
              <motion.div key={u.id} {...fade} className="w-72 shrink-0 snap-start">
                <Link to="/login" className="block overflow-hidden rounded-[1.75rem] bg-white shadow-card transition hover:shadow-lift">
                  <div className="relative h-32"><Photo src={u.cover} alt="" className="h-full w-full" /></div>
                  <div className="-mt-10 px-5 pb-5"><Avatar src={u.avatar} name={u.name} size="lg" ring />
                    <h3 className="mt-2 text-2xl font-bold">{u.name}</h3>
                    <p className="text-sm text-slate">@{u.username} · {flagFor(u.originCountry)} {u.originCity}</p>
                    <p className="mt-1 text-sm font-medium">{bike ? `${bike.brand} ${bike.model}` : t('landing.noBike')}</p>
                    <p className="mt-3 font-display text-lg font-semibold uppercase text-orange">{fmtKm(st.km)} · {st.countries} {st.countries === 1 ? t('landing.country') : t('landing.countries')}</p>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* LUGARES */}
      <section className="bg-sand-light py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div {...fade}><p className="eyebrow">{t('landing.placesEyebrow')}</p><h2 className="display-lg mt-2">{t('landing.placesTitle').split('|').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</h2></motion.div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {places.map((p) => (
              <motion.div key={p.id} {...fade}>
                <Link to="/login" className="group block overflow-hidden rounded-3xl bg-white shadow-card">
                  <Photo src={p.photos[0]} alt={p.name} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-105" />
                  <div className="p-4"><h3 className="text-2xl font-bold leading-none">{p.name}</h3><p className="mt-1 flex items-center gap-1 text-sm text-slate"><MapPin size={13} />{p.city}, {p.country}</p>
                    <div className="mt-2 flex items-center gap-2"><Stars value={p.avg} size={14} /><span className="text-sm font-semibold">{p.avg.toFixed(1)}</span><span className="text-xs text-slate">({p.count})</span></div></div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <motion.div {...fade}><p className="eyebrow">{t('landing.howEyebrow')}</p><h2 className="display-lg mt-2">{t('landing.howTitle').split('|').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</h2></motion.div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { n: '01', icon: MapIcon, t: t('landing.s1t'), d: t('landing.s1d') },
            { n: '02', icon: BookOpen, t: t('landing.s2t'), d: t('landing.s2d') },
            { n: '03', icon: Users, t: t('landing.s3t'), d: t('landing.s3d') },
          ].map(({ n, icon: Icon, t, d }, i) => (
            <motion.div key={n} {...fade} transition={{ duration: 0.6, delay: i * 0.12 }} className="relative overflow-hidden rounded-[2rem] bg-white p-8 shadow-card">
              <span className="absolute -right-2 -top-6 font-display text-[9rem] font-extrabold leading-none text-sand">{n}</span>
              <div className="relative"><div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-orange text-white"><Icon size={24} /></div><h3 className="text-3xl font-bold">{t}</h3><p className="mt-3 text-slate">{d}</p></div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative isolate overflow-hidden bg-forest py-28 text-center text-paper">
        <Photo src={photo('thailand-road', 2)} alt="" className="absolute inset-0 -z-10 h-full w-full opacity-30" />
        <motion.div {...fade} className="mx-auto max-w-3xl px-5">
          <h2 className="display-lg">{t('landing.ctaTitle').split('|').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</h2>
          <p className="mx-auto mt-5 max-w-lg text-paper/80">{t('landing.ctaText')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/register" size="lg">{t('landing.createAccount')}</ButtonLink>
            <ButtonLink to="/login?demo=1" size="lg" variant="light">{t('landing.trySean')}</ButtonLink>
          </div>
        </motion.div>
      </section>

      <footer className="bg-asphalt px-5 py-12 text-sand sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div><Logo light /><p className="mt-3 text-sm text-sand/60">Every road tells a story.</p></div>
          <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm" aria-label="Rodapé"><a href="#viagens" className="hover:text-orange">{t('landing.navTrips')}</a><a href="#mapa" className="hover:text-orange">{t('landing.navMap')}</a><Link to="/login" className="hover:text-orange">{t('landing.signIn')}</Link><Link to="/register" className="hover:text-orange">{t('landing.register')}</Link></nav>
          <p className="max-w-xs text-xs text-sand/50">{t('landing.footerDemo')}<br /><span className="mt-1 inline-block font-semibold text-sand/80">{t('landing.developedBy')}</span></p>
        </div>
      </footer>
    </div>
  )
}
