import { BarChart3, Download, Info, Plus, Route, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Field'
import { downloadFile } from '@/components/stats/download'
import { ExpenseModal, type ExpenseFormValues } from '@/components/stats/ExpenseForm'
import { ExpenseList } from '@/components/stats/ExpenseList'
import { StatsCharts } from '@/components/stats/StatsCharts'
import { StatsHero } from '@/components/stats/StatsHero'
import { useDb, useMe } from '@/hooks/useDb'
import { t } from '@/i18n'
import { fmtDate } from '@/lib/format'
import { EXPENSE_LABEL, STATUS_LABEL } from '@/lib/labels'
import { CURRENCIES } from '@/services/currency'
import { computeTripStats, expensesToCsv } from '@/services/stats'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'
import type { Currency, Expense } from '@/types'

export default function Statistics() {
  const me = useMe()
  const { data } = useDb()
  const [params, setParams] = useSearchParams()
  const [currency, setCurrency] = useState<Currency>('EUR')
  const [formOpen, setFormOpen] = useState(false)

  const myTrips = useMemo(
    () => data.trips.filter((x) => x.authorId === me?.id).sort((a, b) => b.startDate.localeCompare(a.startDate)),
    [data.trips, me?.id],
  )
  const wanted = params.get('trip')
  const trip = myTrips.find((x) => x.id === wanted) ?? myTrips.find((x) => x.status === 'ongoing') ?? myTrips[0]

  const entries = useMemo(() => data.tripEntries.filter((e) => e.tripId === trip?.id), [data.tripEntries, trip?.id])
  const expenses = useMemo(() => data.expenses.filter((x) => x.tripId === trip?.id), [data.expenses, trip?.id])
  const stats = useMemo(() => (trip ? computeTripStats(trip, entries, expenses) : null), [trip, entries, expenses])

  if (!me || !trip || !stats) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState icon={<BarChart3 size={28} />} title={t('stats.empty.title')} text={t('stats.empty.text')}
          action={<ButtonLink to="/trips/new">{t('stats.empty.cta')}</ButtonLink>} />
      </div>
    )
  }

  const onSubmit = (v: ExpenseFormValues) => {
    useDataStore.getState().addExpense({ tripId: trip.id, authorId: me.id, ...v })
    setFormOpen(false)
    toast(t('stats.exp.added'), 'success')
  }
  const onDelete = (x: Expense) =>
    useUiStore.getState().askConfirm({
      title: t('stats.exp.confirmTitle'), message: t('stats.exp.confirmMsg', { name: x.description || EXPENSE_LABEL[x.category] }), confirmLabel: t('common.delete'),
      onConfirm: () => { useDataStore.getState().deleteExpense(x.id); toast(t('stats.exp.deleted'), 'info') },
    })
  const exportCsv = () => {
    downloadFile(`\uFEFF${expensesToCsv(expenses, EXPENSE_LABEL)}`, `expenses-${trip.id}.csv`, 'text/csv;charset=utf-8')
    toast(t('stats.exp.csvDone'), 'success')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-8 sm:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-orange">{t('stats.eyebrow')}</p>
          <h1 className="display-lg mt-1">{trip.title}</h1>
          <p className="mt-1 text-sm text-slate">
            {STATUS_LABEL[trip.status]} · {fmtDate(trip.startDate, 'd MMM yyyy')}{trip.endDate ? ` → ${fmtDate(trip.endDate, 'd MMM yyyy')}` : ''}
          </p>
        </div>
        <div className="sm:w-72">
          <Select value={trip.id} onChange={(e) => setParams({ trip: e.target.value }, { replace: true })} aria-label={t('stats.chooseTrip')}>
            {myTrips.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          </Select>
        </div>
      </header>

      {entries.length === 0 && (
        <div className="flex items-center gap-4 rounded-3xl bg-sand-light p-5">
          <Route className="shrink-0 text-orange" aria-hidden />
          <p className="flex-1 text-sm">{t('stats.noEntries')}</p>
          <ButtonLink to={`/trips/${trip.id}`} variant="outline" size="sm">{t('stats.viewTrip')}</ButtonLink>
        </div>
      )}

      <StatsHero stats={stats} currency={currency} tripTitle={trip.title} />
      <StatsCharts stats={stats} entries={entries} expenses={expenses} currency={currency} />

      <section aria-labelledby="desp" className="rounded-[2rem] bg-white p-5 shadow-card sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="desp" className="text-4xl font-bold">{t('stats.exp.title')}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-semibold">
              {t('stats.exp.showIn')}
              <Select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="!w-28 !py-2">
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </label>
            <Button variant="outline" size="sm" icon={<Download size={16} />} onClick={exportCsv} disabled={expenses.length === 0}>{t('stats.exp.csv')}</Button>
            <Button size="sm" icon={<Plus size={16} />} onClick={() => setFormOpen(true)}>{t('stats.exp.add')}</Button>
          </div>
        </div>
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-sand-light px-4 py-3 text-xs text-slate" role="note">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
          {t('stats.exp.rates')}
        </p>
        <div className="mt-6">
          {expenses.length === 0 ? (
            <EmptyState icon={<Wallet size={28} />} title={t('stats.exp.emptyTitle')} text={t('stats.exp.emptyText')}
              action={<Button icon={<Plus size={16} />} onClick={() => setFormOpen(true)}>{t('stats.exp.add')}</Button>} />
          ) : (
            <ExpenseList expenses={expenses} currency={currency} onDelete={onDelete} />
          )}
        </div>
      </section>

      <ExpenseModal open={formOpen} onClose={() => setFormOpen(false)} onSubmit={onSubmit} />
    </div>
  )
}
