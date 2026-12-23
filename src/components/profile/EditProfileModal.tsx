import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { t } from '@/i18n'
import { Button } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { PhotoUploader } from '@/components/ui/PhotoUploader'
import { useDataStore } from '@/stores/dataStore'
import { toast } from '@/stores/uiStore'
import type { User } from '@/types'

const makeSchema = () => z.object({
  name: z.string().trim().min(2, t('profile.err.name')).max(60, t('profile.err.max60')),
  bio: z.string().trim().max(280, t('profile.err.max280')),
  originCity: z.string().trim().max(60),
  originCountry: z.string().trim().min(1, t('profile.err.country')),
  locName: z.string().trim().max(80),
  locCountry: z.string().trim().max(60),
  avatar: z.array(z.string()),
  cover: z.array(z.string()),
}).refine((v) => !v.locName || v.locCountry, { path: ['locCountry'], message: t('profile.err.locCountry') })
type Values = z.infer<ReturnType<typeof makeSchema>>

export function EditProfileModal({ user, open, onClose }: { user: User; open: boolean; onClose: () => void }) {
  const updateUser = useDataStore((s) => s.updateUser)
  const { register, control, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(makeSchema()),
    defaultValues: {
      name: user.name, bio: user.bio, originCity: user.originCity, originCountry: user.originCountry,
      locName: user.currentLocation?.name ?? '', locCountry: user.currentLocation?.country ?? '',
      avatar: user.avatar ? [user.avatar] : [], cover: user.cover ? [user.cover] : [],
    },
  })
  const submit = (v: Values) => {
    const cur = user.currentLocation
    updateUser(user.id, {
      name: v.name, bio: v.bio, originCity: v.originCity, originCountry: v.originCountry,
      avatar: v.avatar[0] ?? user.avatar, cover: v.cover[0] ?? user.cover,
      currentLocation: v.locName ? { name: v.locName, country: v.locCountry, lat: cur?.lat ?? 0, lng: cur?.lng ?? 0 } : undefined,
    })
    toast(t('profile.edit.saved'), 'success')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={t('profile.edit.title')} wide>
      {open && (
        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">{t('profile.edit.avatar')}</span>
            <Controller control={control} name="avatar" render={({ field }) => <PhotoUploader single value={field.value} onChange={field.onChange} />} />
          </div>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">{t('profile.edit.cover')}</span>
            <Controller control={control} name="cover" render={({ field }) => <PhotoUploader single value={field.value} onChange={field.onChange} />} />
          </div>
          <Field label={t('profile.edit.name')} error={errors.name?.message}><Input {...register('name')} /></Field>
          <Field label={t('profile.edit.bio')} error={errors.bio?.message}><Textarea rows={3} {...register('bio')} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('profile.edit.city')} error={errors.originCity?.message}><Input {...register('originCity')} /></Field>
            <Field label={t('profile.edit.country')} error={errors.originCountry?.message}><Input {...register('originCountry')} /></Field>
            <Field label={t('profile.edit.loc')} hint={t('profile.edit.locHint')}><Input {...register('locName')} placeholder={t('profile.edit.locPlaceholder')} /></Field>
            <Field label={t('profile.edit.locCountry')} error={errors.locCountry?.message}><Input {...register('locCountry')} placeholder={t('profile.edit.locCountryPlaceholder')} /></Field>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit">{t('profile.edit.submit')}</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
