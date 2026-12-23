import { Trash2 } from 'lucide-react'
import { IconButton } from '@/components/ui/Button'
import { t } from '@/i18n'
import { fmtDate, fmtMoney } from '@/lib/format'
import { EXPENSE_COLOR, EXPENSE_LABEL } from '@/lib/labels'
import { convert, toEur } from '@/services/currency'
import type { Currency, Expense } from '@/types'
import { ExpenseIcon } from './expenseIcons'

/** Expenses grouped by day (most recent first), each with original amount and EUR equivalent. */
export function ExpenseList({ expenses, currency, onDelete }: { expenses: Expense[]; currency: Currency; onDelete: (x: Expense) => void }) {
  const groups = new Map<string, Expense[]>()
  for (const x of [...expenses].sort((a, b) => b.date.localeCompare(a.date))) groups.set(x.date, [...(groups.get(x.date) ?? []), x])
  return (
    <div className="space-y-6">
      {[...groups].map(([day, list]) => {
        const dayEur = list.reduce((s, x) => s + toEur(x.amount, x.currency), 0)
        return (
          <section key={day} aria-label={fmtDate(day)}>
            <div className="mb-2 flex items-baseline justify-between border-b border-asphalt/10 pb-2">
              <h4 className="text-xl font-bold">{fmtDate(day, 'd MMMM')}</h4>
              <span className="text-sm font-semibold text-slate">{fmtMoney(convert(dayEur, 'EUR', currency), currency)}</span>
            </div>
            <ul className="divide-y divide-asphalt/5">
              {list.map((x) => (
                <li key={x.id} className="flex items-center gap-3 py-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white" style={{ background: EXPENSE_COLOR[x.category] }}>
                    <ExpenseIcon category={x.category} size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{x.description || EXPENSE_LABEL[x.category]}</p>
                    <p className="text-xs text-slate">{EXPENSE_LABEL[x.category]}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{fmtMoney(x.amount, x.currency)}</p>
                    {x.currency !== 'EUR' && <p className="text-xs text-slate">≈ {fmtMoney(toEur(x.amount, x.currency))}</p>}
                  </div>
                  <IconButton label={t('stats.exp.deleteAria', { name: x.description || EXPENSE_LABEL[x.category] })} onClick={() => onDelete(x)} className="text-slate hover:text-red-600"><Trash2 size={18} /></IconButton>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
