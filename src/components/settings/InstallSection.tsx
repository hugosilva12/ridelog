import { t } from '@/i18n'
import { Download, Wifi, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { toast } from '@/stores/uiStore'
import { Row } from './Section'

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

export function InstallSection() {
  const [evt, setEvt] = useState<InstallEvent | null>(null)
  const [online, setOnline] = useState(navigator.onLine)
  const installed = window.matchMedia('(display-mode: standalone)').matches
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent) }
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  const install = async () => {
    if (!evt) return
    await evt.prompt()
    const { outcome } = await evt.userChoice
    if (outcome === 'accepted') toast(t('settings.installed'), 'success')
    setEvt(null)
  }
  return (
    <>
      <Row title={t('settings.install')}
        text={installed ? t('settings.installInstalled') : evt ? t('settings.installReady') : t('settings.installManual')}
        action={evt && !installed ? <Button size="sm" icon={<Download size={16} />} onClick={() => void install()}>{t('settings.installBtn')}</Button> : undefined} />
      <Row title={t('settings.connection')} text={online ? t('settings.onlineText') : t('settings.offlineText')}
        action={<span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ${online ? 'bg-forest text-paper' : 'bg-orange text-white'}`}>{online ? <Wifi size={14} /> : <WifiOff size={14} />}{online ? t('settings.online') : t('settings.offline')}</span>} />
    </>
  )
}
