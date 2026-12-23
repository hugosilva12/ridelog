import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { t } from '@/i18n'
import { EXPENSE_COLOR, EXPENSE_LABEL } from '@/lib/labels'
import { fmtKm, fmtMoney, fmtNum, fmtShort } from '@/lib/format'
import { convert } from '@/services/currency'
import { consumptionSeries, cumulativeKm, expensesByDay, type TripStats } from '@/services/stats'
import { EXPENSE_CATEGORIES, type Currency, type Expense, type TripEntry } from '@/types'
import { axisProps, ChartCard, tooltipStyle } from './ChartCard'

const tick = (d: string) => fmtShort(d)
const label = (d: unknown) => fmtShort(String(d))
const grid = <CartesianGrid vertical={false} stroke="#151718" strokeOpacity={0.07} />

export function StatsCharts({ stats, entries, expenses, currency }: { stats: TripStats; entries: TripEntry[]; expenses: Expense[]; currency: Currency }) {
  const km = cumulativeKm(stats.kmByDay)
  const perDay = expensesByDay(expenses).map((r) => ({ ...r, ...Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, convert(r[c], 'EUR', currency)])) }))
  const money = (eur: number) => fmtMoney(convert(eur, 'EUR', currency), currency)
  const donut = EXPENSE_CATEGORIES.map((c) => ({ key: c, name: EXPENSE_LABEL[c], value: stats.byCategory[c] })).filter((d) => d.value > 0)
  const cons = consumptionSeries(entries)
  const best = stats.kmByDay.reduce((m, d) => (d.km > m.km ? d : m), { day: '', km: 0 })

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {km.length > 0 && (
        <ChartCard title={t('stats.chart.kmDay')} caption={t('stats.chart.kmDayCap')}
          summary={t('stats.chart.kmDaySummary', { n: km.length, total: fmtKm(stats.totalKm), best: best.day ? `${fmtShort(best.day)} (${fmtKm(best.km)})` : t('stats.chart.noData') })}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={km} margin={{ left: -12, right: 4, top: 8 }}>
              {grid}
              <XAxis dataKey="day" tickFormatter={tick} {...axisProps} minTickGap={16} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={label} formatter={(v) => [fmtKm(Number(v)), t('stats.chart.distance')]} cursor={{ fill: '#FF632E', fillOpacity: 0.08 }} />
              <Bar dataKey="km" fill="#FF632E" radius={[8, 8, 2, 2]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
      {km.length > 0 && (
        <ChartCard title={t('stats.chart.kmCum')} caption={t('stats.chart.kmCumCap')} summary={t('stats.chart.kmCumSummary', { total: fmtKm(stats.totalKm), n: km.length })}>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={km} margin={{ left: -12, right: 4, top: 8 }}>
              <defs>
                <linearGradient id="kmFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#344D41" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#344D41" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              {grid}
              <XAxis dataKey="day" tickFormatter={tick} {...axisProps} minTickGap={16} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={label} formatter={(v) => [fmtKm(Number(v)), t('stats.chart.cumulative')]} />
              <Area type="monotone" dataKey="total" stroke="#344D41" strokeWidth={3} fill="url(#kmFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
      {donut.length > 0 && (
        <ChartCard title={t('stats.chart.byCat')} caption={t('stats.chart.byCatCap', { total: money(stats.expensesEur) })}
          summary={t('stats.chart.byCatSummary', { list: donut.map((d) => `${d.name} ${money(d.value)}`).join('; ') })}>
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-56 w-56 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donut} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="none">
                    {donut.map((d) => <Cell key={d.key} fill={EXPENSE_COLOR[d.key]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => money(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full space-y-2 text-sm">
              {donut.map((d) => (
                <li key={d.key} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ background: EXPENSE_COLOR[d.key] }} aria-hidden />
                  <span className="flex-1">{d.name}</span>
                  <span className="font-semibold">{money(d.value)}</span>
                  <span className="w-10 text-right text-slate">{fmtNum((d.value / stats.expensesEur) * 100)}%</span>
                </li>
              ))}
            </ul>
          </div>
        </ChartCard>
      )}
      {perDay.length > 0 && (
        <ChartCard title={t('stats.chart.byDay')} caption={t('stats.chart.byDayCap', { currency })} summary={t('stats.chart.byDaySummary', { n: perDay.length, total: money(stats.expensesEur) })}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={perDay} margin={{ left: -12, right: 4, top: 8 }}>
              {grid}
              <XAxis dataKey="day" tickFormatter={tick} {...axisProps} minTickGap={16} />
              <YAxis {...axisProps} tickFormatter={(v: number) => fmtNum(v)} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={label} formatter={(v, n) => [fmtMoney(Number(v), currency), EXPENSE_LABEL[n as keyof typeof EXPENSE_LABEL] ?? n]} cursor={{ fill: '#151718', fillOpacity: 0.05 }} />
              {EXPENSE_CATEGORIES.map((c) => <Bar key={c} dataKey={c} stackId="x" fill={EXPENSE_COLOR[c]} maxBarSize={36} />)}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
      {cons.length >= 2 && (
        <ChartCard title={t('stats.chart.cons')} caption={t('stats.chart.consCap')} className="lg:col-span-2"
          summary={t('stats.chart.consSummary', { min: fmtNum(Math.min(...cons.map((c) => c.value)), 1), max: fmtNum(Math.max(...cons.map((c) => c.value)), 1) })}>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={cons} margin={{ left: -12, right: 4, top: 8 }}>
              {grid}
              <XAxis dataKey="day" tickFormatter={tick} {...axisProps} minTickGap={16} />
              <YAxis {...axisProps} domain={['auto', 'auto']} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={label} formatter={(v) => [`${fmtNum(Number(v), 1)} l/100km`, t('stats.chart.consLabel')]} />
              <Line type="monotone" dataKey="value" stroke="#FF632E" strokeWidth={3} dot={{ r: 4, fill: '#FF632E', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </div>
  )
}
