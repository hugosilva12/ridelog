import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

interface PhotoDB extends DBSchema {
  photos: { key: string; value: Blob }
}

const PREFIX = 'idb:'
let dbPromise: Promise<IDBPDatabase<PhotoDB>> | null = null
const getDb = () => (dbPromise ??= openDB<PhotoDB>('ridelog-photos', 1, { upgrade: (db) => db.createObjectStore('photos') }))

export const isLocalPhoto = (src: string) => src.startsWith(PREFIX)

/** Downscale to maxSize and re-encode as JPEG so uploads stay light. */
export async function compressImage(file: Blob, maxSize = 1600, quality = 0.8): Promise<Blob> {
  if (typeof createImageBitmap === 'undefined') return file
  try {
    const bmp = await createImageBitmap(file)
    const scale = Math.min(1, maxSize / Math.max(bmp.width, bmp.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((res) => canvas.toBlob((b) => res(b ?? file), 'image/jpeg', quality))
  } catch {
    return file
  }
}

export async function savePhoto(file: Blob): Promise<string> {
  const blob = await compressImage(file)
  const key = crypto.randomUUID()
  await (await getDb()).put('photos', blob, key)
  return PREFIX + key
}

export async function getPhotoBlob(src: string): Promise<Blob | undefined> {
  if (!isLocalPhoto(src)) return undefined
  return (await getDb()).get('photos', src.slice(PREFIX.length))
}

const urlCache = new Map<string, string>()
export async function resolvePhotoUrl(src: string): Promise<string> {
  if (!isLocalPhoto(src)) return src
  const cached = urlCache.get(src)
  if (cached) return cached
  const blob = await getPhotoBlob(src)
  if (!blob) return ''
  const url = URL.createObjectURL(blob)
  urlCache.set(src, url)
  return url
}

export async function deletePhoto(src: string) {
  if (isLocalPhoto(src)) await (await getDb()).delete('photos', src.slice(PREFIX.length))
}

export async function clearPhotos() {
  await (await getDb()).clear('photos')
  urlCache.clear()
}

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = () => rej(r.error)
    r.readAsDataURL(b)
  })

/** Export all locally stored photos (for JSON backup). */
export async function exportPhotos(): Promise<Record<string, string>> {
  const db = await getDb()
  const keys = await db.getAllKeys('photos')
  const out: Record<string, string> = {}
  for (const k of keys) {
    const b = await db.get('photos', k)
    if (b) out[PREFIX + k] = await blobToDataUrl(b)
  }
  return out
}

export async function importPhotos(map: Record<string, string>) {
  const db = await getDb()
  for (const [src, dataUrl] of Object.entries(map)) {
    if (!isLocalPhoto(src)) continue
    const blob = await (await fetch(dataUrl)).blob()
    await db.put('photos', blob, src.slice(PREFIX.length))
  }
}
