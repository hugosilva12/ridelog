import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { t } from '@/i18n'
import { Button } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { PhotoUploader } from '@/components/ui/PhotoUploader'
import { todayISO } from '@/lib/format'
import type { Motorcycle } from '@/types'

const makeSchema = () => z.object({
  brand: z.string().trim().min(1, t('garage.err.brand')),
  model: z.string().trim().min(1, t('garage.err.model')),
  year: z.number({ message: t('garage.err.year') }).int().min(1900, t('garage.err.year')).max(new Date().getFullYear() + 1, t('garage.err.year')),
  displacementCc: z.number({ message: t('garage.err.cc') }).int().min(1, t('garage.err.cc')).max(3000, t('garage.err.ccMax')),
  color: z.string().trim().min(1, t('garage.err.color')),
  nickname: z.string().trim().max(40, t('garage.err.max40')),
  odometerKm: z.number({ message: t('garage.err.odometer') }).min(0, t('garage.err.negative')),
  acquiredAt: z.string().min(1, t('garage.err.date')),
  photos: z.array(z.string()),
  description: z.string().trim().max(1200, t('garage.err.max1200')),
  accessories: z.array(z.string()),
  modifications: z.array(z.string()),
  tires: z.string().trim(),
  tankLiters: z.number({ message: t('garage.err.tank') }).min(0, t('garage.err.invalid')).max(100, t('garage.err.invalid')),
  isPrimary: z.boolean(),
})
export type MotorcycleFormValues = z.infer<ReturnType<typeof makeSchema>>

function TagInput({ label, value, onChange, placeholder }: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [text, setText] = useState('')
  const add = () => {
    const parts = text.split(',').map((s) => s.trim()).filter((s) => s && !value.includes(s))
    if (parts.length) onChange([...value, ...parts])
    setText('')
  }
  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <div className="flex gap-2">
        <Input value={text} placeholder={placeholder} aria-label={label}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <Button type="button" variant="outline" onClick={add}>{t('garage.form.add')}</Button>
      </div>
      {value.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {value.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-sand-light px-3 py-1 text-sm font-medium">
              {tag}
              <button type="button" aria-label={t('garage.form.removeTag', { name: tag })} onClick={() => onChange(value.filter((x) => x !== tag))} className="rounded-full p-0.5 hover:bg-asphalt/10"><X size={14} /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function MotorcycleForm({ initial, onSubmit, onCancel, submitLabel = t('common.save') }: {
  initial?: Motorcycle
  onSubmit: (v: MotorcycleFormValues) => void
  onCancel: () => void
  submitLabel?: string
}) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<MotorcycleFormValues>({
    resolver: zodResolver(makeSchema()),
    defaultValues: initial
      ? { ...initial }
      : { brand: '', model: '', year: new Date().getFullYear(), displacementCc: 0, color: '', nickname: '', odometerKm: 0, acquiredAt: todayISO(), photos: [], description: '', accessories: [], modifications: [], tires: '', tankLiters: 0, isPrimary: false },
  })
  const num = { valueAsNumber: true } as const
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('garage.form.brand')} error={errors.brand?.message}><Input {...register('brand')} placeholder="Honda" /></Field>
        <Field label={t('garage.form.model')} error={errors.model?.message}><Input {...register('model')} placeholder="Africa Twin" /></Field>
        <Field label={t('garage.form.year')} error={errors.year?.message}><Input type="number" inputMode="numeric" {...register('year', num)} /></Field>
        <Field label={t('garage.form.cc')} error={errors.displacementCc?.message}><Input type="number" inputMode="numeric" {...register('displacementCc', num)} /></Field>
        <Field label={t('garage.form.color')} error={errors.color?.message}><Input {...register('color')} placeholder={t('garage.form.colorPlaceholder')} /></Field>
        <Field label={t('garage.form.nickname')} error={errors.nickname?.message} hint={t('garage.form.nicknameHint')}><Input {...register('nickname')} /></Field>
        <Field label={t('garage.form.odometer')} error={errors.odometerKm?.message}><Input type="number" inputMode="numeric" {...register('odometerKm', num)} /></Field>
        <Field label={t('garage.form.acquiredAt')} error={errors.acquiredAt?.message}><Input type="date" max={todayISO()} {...register('acquiredAt')} /></Field>
        <Field label={t('garage.form.tires')} error={errors.tires?.message}><Input {...register('tires')} placeholder={t('garage.form.tiresPlaceholder')} /></Field>
        <Field label={t('garage.form.tank')} error={errors.tankLiters?.message}><Input type="number" step="0.1" inputMode="decimal" {...register('tankLiters', num)} /></Field>
      </div>
      <div>
        <span className="mb-1.5 block text-sm font-semibold">{t('garage.form.photos')}</span>
        <Controller control={control} name="photos" render={({ field }) => <PhotoUploader value={field.value} onChange={field.onChange} max={10} />} />
      </div>
      <Field label={t('garage.form.description')} error={errors.description?.message}><Textarea {...register('description')} placeholder={t('garage.form.descPlaceholder')} /></Field>
      <Controller control={control} name="accessories" render={({ field }) => <TagInput label={t('garage.accessories')} value={field.value} onChange={field.onChange} placeholder={t('garage.form.accPlaceholder')} />} />
      <Controller control={control} name="modifications" render={({ field }) => <TagInput label={t('garage.modifications')} value={field.value} onChange={field.onChange} placeholder={t('garage.form.modPlaceholder')} />} />
      <label className="flex items-center gap-3 rounded-2xl bg-sand-light px-4 py-3 text-sm font-semibold">
        <input type="checkbox" className="h-5 w-5 accent-orange" {...register('isPrimary')} />{t('garage.form.primary')}
      </label>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>
        <Button type="submit" disabled={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  )
}
