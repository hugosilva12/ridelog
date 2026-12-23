import { t } from '@/i18n'
import { Database, Info, LogOut, Smartphone, User as UserIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { DataSection } from '@/components/settings/DataSection'
import { InstallSection } from '@/components/settings/InstallSection'
import { LangSwitch } from '@/components/layout/LangSwitch'
import { Row, Section } from '@/components/settings/Section'
import { Button, ButtonLink } from '@/components/ui/Button'
import { useMe } from '@/hooks/useDb'
import { useAuthStore } from '@/stores/authStore'

export default function Settings() {
  const me = useMe()
  const nav = useNavigate()
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-8 lg:py-12">
      <header className="mb-4">
        <div className="eyebrow">{t('settings.eyebrow')}</div>
        <h1 className="display-xl">{t('nav.settings')}</h1>
        <p className="mt-2 text-slate">{t('settings.intro')}</p>
      </header>

      <Section title={t('settings.account')} icon={<UserIcon size={26} />}>
        <Row title={t('settings.name')} text={me?.name} />
        <Row title={t('settings.email')} text={me?.email} />
        {me && <ButtonLink to={`/profile/${me.username}?edit=1`} variant="outline" size="sm">{t('settings.editProfile')}</ButtonLink>}
      </Section>

      <Section title={t('settings.data')} icon={<Database size={26} />}><DataSection /></Section>
      <Section title={t('settings.app')} icon={<Smartphone size={26} />}>
        <InstallSection />
        <Row title={t('common.language')} action={<LangSwitch />} />
      </Section>

      <Section title={t('settings.session')} icon={<LogOut size={26} />}>
        <Button variant="dark" icon={<LogOut size={16} />} onClick={() => { useAuthStore.getState().logout(); nav('/') }}>{t('settings.logout')}</Button>
      </Section>

      <Section title={t('settings.about')} icon={<Info size={26} />}>
        <p className="text-sm text-slate">
          <strong className="text-asphalt">RIDELOG</strong> — {t('settings.aboutText')}
        </p>
      </Section>
    </div>
  )
}
