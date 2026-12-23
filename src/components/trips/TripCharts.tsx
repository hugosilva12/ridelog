import { Bar, BarChart, CartesianGrid, Cell, Area, AreaChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { t } from '@/i18n'
import { fmtKm, fmtNum, fmtShort } from '@/lib/format'
import { ENTRY_TYPE_LABEL } from '@/lib/labels'
import type { TripStats } from '@/services/stats'
import type { EntryType, TripEntry } from '@/types'

const COLORS = ['#FF632E', '#344D41', '#151718', '#C9A66B', '#747B80', '#E8A33D', '#B9B2A3', '#8FA79A', '#D9461A', '#5B6B63']

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-card">
      <h3 className="text-2xl font-bold">{title}</h3>
      <div className="mt-3 h-64">{children}</div>
    </section>
  )
}

export function TripCharts({ stats, entries }: { stats: TripStats; entries: TripEntry[] }) {
  const daily = stats.kmByDay.map((d) => ({ ...d, label: fmtShort(d.day) }))
  const cumulative = daily.map((d, i) => ({ ...d, total: daily.slice(0, i + 1).reduce((a, x) => a + x.km, 0) }))
  const byType = Object.entries(entries.reduce<Record<string, number>>((m, e) => ({ ...m, [e.type]: (m[e.type] ?? 0) + 1 }), {})).map(([type, value]) => ({ name: ENTRY_TYPE_LABEL[type as EntryType], value }))
  const numbers: [string, string][] = [
    [t('trips.statTotalKm'), fmtKm(stats.totalKm)],
    [t('trips.statDays'), fmtNum(stats.days)],
    [t('trips.statAvg'), fmtKm(stats.avgKmPerDay)],
    [t('trips.statDriving'), `${fmtNum(stats.drivingMinutes / 60, 1)} h`],
    [t('trips.statFuel'), `${fmtNum(stats.fuelLiters, 1)} L`],
    [t('trips.statConsumption'), stats.consumption != null ? `${fmtNum(stats.consumption, 1)} L/100 km` : '—'],
  ]
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {numbers.map(([l, v]) => (
          <div key={l} className="rounded-3xl bg-white p-5 shadow-card">
            <div className="font-display text-3xl font-bold leading-none sm:text-4xl">{v}</div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-widest text-slate">{l}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t('trips.chartKmDay')}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily}><CartesianGrid vertical={false} strokeOpacity={0.15} /><XAxis dataKey="label" tickLine={false} fontSize={11} /><YAxis tickLine={false} axisLine={false} fontSize={11} width={40} /><Tooltip formatter={(v) => fmtKm(Number(v))} /><Bar dataKey="km" fill="#FF632E" radius={[8, 8, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title={t('trips.chartCumulative')}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cumulative}><CartesianGrid vertical={false} strokeOpacity={0.15} /><XAxis dataKey="label" tickLine={false} fontSize={11} /><YAxis tickLine={false} axisLine={false} fontSize={11} width={44} /><Tooltip formatter={(v) => fmtKm(Number(v))} /><Area type="monotone" dataKey="total" stroke="#344D41" strokeWidth={3} fill="#344D41" fillOpacity={0.18} /></AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card title={t('trips.chartTypes')}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={byType} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="85%" paddingAngle={2} label={(p) => String(p.name)}>{byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}
