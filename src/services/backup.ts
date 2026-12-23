import { exportPhotos, importPhotos } from '@/repositories/photoStore'
import type { Dataset } from '@/types'
import { validateDataset } from './validation'

export interface BackupFile {
  app: 'ridelog'
  exportedAt: string
  dataset: Dataset
  photos: Record<string, string>
}

export async function buildBackup(dataset: Dataset): Promise<BackupFile> {
  return { app: 'ridelog', exportedAt: new Date().toISOString(), dataset, photos: await exportPhotos() }
}

export function downloadJson(obj: unknown, filename: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export type ImportResult = { ok: true; dataset: Dataset } | { ok: false; errors: string[] }

/** Accepts either a BackupFile or a bare Dataset. Validates before touching any state. */
export async function parseBackup(text: string): Promise<ImportResult> {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, errors: ['O ficheiro não é JSON válido.'] }
  }
  const obj = json as Partial<BackupFile> & Record<string, unknown>
  const raw = obj && obj.app === 'ridelog' ? obj.dataset : json
  const res = validateDataset(raw)
  if (!res.ok) return res
  if (obj.app === 'ridelog' && obj.photos) await importPhotos(obj.photos)
  return { ok: true, dataset: res.data }
}
