import { t } from '@/i18n'
import { Download, RotateCcw, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { clearPhotos } from '@/repositories/photoStore'
import { buildBackup, downloadJson, parseBackup } from '@/services/backup'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'
import { DATA_VERSION } from '@/types'
import { Row } from './Section'

const fmtBytes = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export function DataSection() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [size, setSize] = useState('…')
  const data = useDataStore((s) => s.data)

  useEffect(() => {
    let photos = ''
    const local = (localStorage.getItem('ridelog:dataset') ?? '').length * 2
    if (navigator.storage?.estimate) void navigator.storage.estimate().then((e) => { photos = e.usage ? t('settings.sizeTotal', { size: fmtBytes(e.usage) }) : ''; setSize(t('settings.sizeData', { size: fmtBytes(local) }) + photos) })
    else setSize(fmtBytes(local))
  }, [data])

  const exportJson = async () => {
    setBusy(true)
    try {
      downloadJson(await buildBackup(useDataStore.getState().data), `ridelog-backup-${new Date().toISOString().slice(0, 10)}.json`)
      toast(t('settings.exported'), 'success')
    } catch { toast(t('settings.exportFail'), 'error') } finally { setBusy(false) }
  }

  const onFile = async (file?: File) => {
    if (!file) return
    setErrors([])
    const res = await parseBackup(await file.text())
    if (!res.ok) { setErrors(res.errors.slice(0, 8)); toast(t('settings.invalidFile'), 'error'); return }
    useUiStore.getState().askConfirm({
      title: t('settings.replaceTitle'),
      message: t('settings.replaceMsg', { users: res.dataset.users.length, trips: res.dataset.trips.length, posts: res.dataset.posts.length }),
      confirmLabel: t('settings.replaceBtn'),
      onConfirm: () => { void useDataStore.getState().replaceDataset(res.dataset).then(() => toast(t('settings.imported'), 'success')) },
    })
  }

  const reset = () => useUiStore.getState().askConfirm({
    title: t('settings.reset') + '?',
    message: t('settings.resetMsg'),
    confirmLabel: t('settings.resetAll'),
    onConfirm: () => { void (async () => { await useDataStore.getState().resetDemo(); await clearPhotos(); location.reload() })() },
  })

  return (
    <>
      <Row title={t('settings.export')} text={t('settings.exportText')} action={<Button variant="dark" size="sm" disabled={busy} icon={<Download size={16} />} onClick={() => void exportJson()}>{busy ? t('settings.exporting') : t('settings.exportBtn')}</Button>} />
      <Row title={t('settings.import')} text={t('settings.importText')} action={<Button variant="outline" size="sm" icon={<Upload size={16} />} onClick={() => fileRef.current?.click()}>{t('settings.importBtn')}</Button>} />
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = '' }} />
      {errors.length > 0 && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="mb-1 font-semibold">{t('settings.importErrTitle')}</div>
          <ul className="list-disc pl-5">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}
      <Row title={t('settings.reset')} text={t('settings.resetText')} action={<Button variant="danger" size="sm" icon={<RotateCcw size={16} />} onClick={reset}>{t('settings.resetBtn')}</Button>} />
      <div className="rounded-2xl bg-sand-light px-4 py-3 text-sm text-slate">{t('settings.dataVersion')} <strong className="text-asphalt">v{DATA_VERSION}</strong> · {t('settings.dataSize')} <strong className="text-asphalt">{size}</strong></div>
    </>
  )
}
