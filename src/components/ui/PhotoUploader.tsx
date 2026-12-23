import { t } from '@/i18n'
import { Camera, ImagePlus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { savePhoto } from '@/repositories/photoStore'
import { toast } from '@/stores/uiStore'
import { Photo } from './Photo'

/** Upload from gallery or camera. Files are compressed and stored in IndexedDB (value = "idb:<id>"). */
export function PhotoUploader({ value, onChange, max = 8, single }: { value: string[]; onChange: (v: string[]) => void; max?: number; single?: boolean }) {
  const gallery = useRef<HTMLInputElement>(null)
  const camera = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const add = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    try {
      const ids: string[] = []
      for (const f of [...files].slice(0, max - (single ? 0 : value.length))) {
        if (!f.type.startsWith('image/')) { toast(t('ui.onlyImages'), 'error'); continue }
        ids.push(await savePhoto(f))
      }
      onChange(single ? ids.slice(0, 1) : [...value, ...ids])
    } catch {
      toast(t('ui.photoSaveFail'), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((p, i) => (
          <div key={p + i} className="relative h-24 w-24 overflow-hidden rounded-2xl">
            <Photo src={p} alt={`Fotografia ${i + 1}`} className="h-full w-full" />
            <button type="button" aria-label={t('ui.removePhoto')} onClick={() => onChange(value.filter((_, k) => k !== i))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-asphalt/80 text-white"><X size={14} /></button>
          </div>
        ))}
        {(single || value.length < max) && (
          <>
            <button type="button" disabled={busy} onClick={() => gallery.current?.click()} className="grid h-24 w-24 place-items-center rounded-2xl border-2 border-dashed border-asphalt/20 text-slate transition hover:border-orange hover:text-orange">
              <span className="flex flex-col items-center gap-1 text-xs font-medium"><ImagePlus size={22} />{busy ? t('ui.saving') : t('ui.gallery')}</span>
            </button>
            <button type="button" disabled={busy} onClick={() => camera.current?.click()} className="grid h-24 w-24 place-items-center rounded-2xl border-2 border-dashed border-asphalt/20 text-slate transition hover:border-orange hover:text-orange">
              <span className="flex flex-col items-center gap-1 text-xs font-medium"><Camera size={22} />{t('ui.camera')}</span>
            </button>
          </>
        )}
      </div>
      <input ref={gallery} type="file" accept="image/*" multiple={!single} hidden onChange={(e) => { void add(e.target.files); e.target.value = '' }} />
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void add(e.target.files); e.target.value = '' }} />
    </div>
  )
}
