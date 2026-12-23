import { t } from '@/i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/uiStore'

const makeSchema = () => z.object({
  name: z.string().min(2, t('auth.nameShort')),
  username: z.string().min(3, t('auth.userMin')).regex(/^[a-z0-9_.]+$/i, t('auth.userChars')),
  email: z.string().email(t('auth.emailInvalid')),
  password: z.string().min(8, t('auth.pwMin')),
})
type Form = z.infer<ReturnType<typeof makeSchema>>

export default function Register() {
  const registerUser = useAuthStore((s) => s.register)
  const nav = useNavigate()
  const [err, setErr] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(makeSchema()) })
  const onSubmit = handleSubmit(async (v) => {
    const r = await registerUser(v)
    if (!r.ok) return setErr(r.error ?? 'Erro')
    toast(t('auth.created'))
    nav('/feed', { replace: true })
  })
  return (
    <AuthLayout title={t('auth.regTitle')} subtitle={t('auth.regSub')} img={2}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label={t('auth.name')} error={errors.name?.message}><Input autoComplete="name" {...register('name')} /></Field>
        <Field label={t('auth.username')} error={errors.username?.message}><Input autoComplete="username" placeholder="ontheroad" {...register('username')} /></Field>
        <Field label={t('auth.email')} error={errors.email?.message}><Input type="email" autoComplete="email" {...register('email')} /></Field>
        <Field label={t('auth.password')} error={errors.password?.message} hint={t('auth.pwHint')}><Input type="password" autoComplete="new-password" {...register('password')} /></Field>
        {err && <p role="alert" className="text-sm font-medium text-red-600">{err}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? t('auth.creating') : t('landing.createAccount')}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate">{t('auth.haveAccount')} <Link to="/login" className="font-semibold text-orange hover:underline">{t('landing.signIn')}</Link></p>
    </AuthLayout>
  )
}
