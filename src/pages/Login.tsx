import { t } from '@/i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { Globe } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { toast } from '@/stores/uiStore'
import { DEMO_PASSWORD, useAuthStore } from '@/stores/authStore'
import { useDataStore } from '@/stores/dataStore'

const makeSchema = () => z.object({ email: z.string().email(t('auth.emailInvalid')), password: z.string().min(1, t('auth.passwordRequired')) })
type Form = z.infer<ReturnType<typeof makeSchema>>

export default function Login() {
  const { login, loginDemo, loginWithGoogle, requestPasswordReset } = useAuthStore()
  const ready = useDataStore((s) => s.ready)
  const nav = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/feed'
  const [serverError, setServerError] = useState('')
  const [forgot, setForgot] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(makeSchema()) })

  useEffect(() => {
    if (params.get('demo') && ready) { loginDemo(); nav(next, { replace: true }) }
  }, [params, ready, loginDemo, nav, next])

  const onSubmit = handleSubmit(async (v) => {
    const r = await login(v.email, v.password)
    if (!r.ok) return setServerError(r.error ?? 'Erro')
    toast(t('auth.welcomeBack'))
    nav(next, { replace: true })
  })

  return (
    <AuthLayout title={t('auth.loginTitle')} subtitle={t('auth.loginSub')}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label={t('auth.email')} error={errors.email?.message}><Input type="email" autoComplete="email" placeholder="sean@ridelog.app" {...register('email')} /></Field>
        <Field label={t('auth.password')} error={errors.password?.message}><Input type="password" autoComplete="current-password" placeholder="••••••••" {...register('password')} /></Field>
        {serverError && <p role="alert" className="text-sm font-medium text-red-600">{serverError}</p>}
        <div className="text-right"><button type="button" onClick={() => setForgot(true)} className="text-sm font-medium text-orange hover:underline">{t('auth.forgot')}</button></div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? t('auth.signingIn') : t('auth.loginTitle')}</Button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-slate"><span className="h-px flex-1 bg-asphalt/10" />{t('auth.or')}<span className="h-px flex-1 bg-asphalt/10" /></div>
      <div className="space-y-3">
        <Button variant="outline" size="lg" className="w-full" icon={<Globe size={18} />} disabled={googleBusy} onClick={async () => { setGoogleBusy(true); await loginWithGoogle(); nav(next, { replace: true }) }}>{googleBusy ? t('auth.googleBusy') : t('auth.google')}</Button>
        <Button variant="dark" size="lg" className="w-full" onClick={() => { loginDemo(); toast(t('auth.demoStarted')); nav(next, { replace: true }) }}>🏍️ {t('auth.demo')}</Button>
      </div>
      <p className="mt-6 text-center text-sm text-slate">{t('auth.noAccount')} <Link to="/register" className="font-semibold text-orange hover:underline">{t('auth.signUpLink')}</Link></p>
      <p className="mt-4 rounded-2xl bg-sand-light p-3 text-xs text-slate">{t('auth.demoHint', { email: 'sean@ridelog.app', pw: DEMO_PASSWORD })}</p>
      <ForgotModal open={forgot} onClose={() => setForgot(false)} onSend={requestPasswordReset} />
    </AuthLayout>
  )
}

function ForgotModal({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: (e: string) => Promise<void> }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const valid = z.string().email().safeParse(email).success
  return (
    <Modal open={open} onClose={() => { onClose(); setSent(false) }} title={t('auth.resetTitle')}>
      {sent ? (
        <p className="py-4 text-slate">{t('auth.resetSent', { email })} <span className="text-xs">{t('auth.resetSimulated')}</span></p>
      ) : (
        <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onSend(email); setBusy(false); setSent(true) }} className="space-y-4">
          <Field label={t('auth.resetEmail')}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="o.teu@email.com" /></Field>
          <Button type="submit" className="w-full" disabled={!valid || busy}>{busy ? t('auth.sending') : t('auth.resetSend')}</Button>
        </form>
      )}
    </Modal>
  )
}
