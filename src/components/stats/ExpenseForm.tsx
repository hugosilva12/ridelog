import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { t } from '@/i18n'
import { todayISO } from '@/lib/format'
import { EXPENSE_LABEL } from '@/lib/labels'
import { CURRENCIES } from '@/services/currency'
import { EXPENSE_CATEGORIES } from '@/types'
import { ExpenseIcon } from './expenseIcons'

const makeSchema = () =>
  z.object({
    date: z.string().min(1, t('stats.form.errDate')),
    category: z.enum(EXPENSE_CATEGORIES),
    amount: z.coerce.number({ error: t('stats.form.errAmount') }).positive(t('stats.form.errPositive')).max(1e9, t('stats.form.errMax')),
    currency: z.enum(['EUR', 'THB', 'USD', 'GBP', 'VND', 'LAK']),
    description: z.string().trim().min(2, t('stats.form.errDesc')).max(120, t('stats.form.errDescMax')),
  })
type Schema = ReturnType<typeof makeSchema>
export type ExpenseFormValues = z.output<Schema>

export function ExpenseModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (v: ExpenseFormValues) => void }) {
  const schema = useMemo(makeSchema, [])
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<z.input<Schema>, unknown, ExpenseFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO(), category: 'combustivel', amount: undefined, currency: 'EUR', description: '' },
  })
  const category = watch('category')
  const submit = handleSubmit((v) => {
    onSubmit(v)
    reset({ date: v.date, category: v.category, amount: undefined, currency: v.currency, description: '' })
  })
  return (
    <Modal open={open} onClose={onClose} title={t('stats.exp.add')}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t('stats.form.category')}</legend>
          <div className="grid grid-cols-4 gap-2">
            {EXPENSE_CATEGORIES.map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setValue('category', c)}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-2.5 text-[11px] font-semibold transition ${category === c ? 'border-orange bg-orange/10 text-orange' : 'border-asphalt/15 hover:border-asphalt/40'}`}>
                <ExpenseIcon category={c} size={20} />
                {EXPENSE_LABEL[c]}
              </button>
            ))}
          </div>
        </fieldset>
        <Field label={t('stats.form.date')} error={errors.date?.message}>
          <Input type="date" {...register('date')} />
        </Field>
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <Field label={t('stats.form.amount')} error={errors.amount?.message}>
            <Input type="number" inputMode="decimal" step="0.01" min="0" placeholder="0.00" {...register('amount')} />
          </Field>
          <Field label={t('stats.form.currency')}>
            <Select {...register('currency')}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select>
          </Field>
        </div>
        <Field label={t('stats.form.description')} error={errors.description?.message}>
          <Input placeholder={t('stats.form.placeholder')} {...register('description')} />
        </Field>
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" className="flex-1">{t('common.save')}</Button>
        </div>
      </form>
    </Modal>
  )
}
