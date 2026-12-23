import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearPhotos, deletePhoto, exportPhotos, getPhotoBlob, importPhotos, isLocalPhoto, resolvePhotoUrl, savePhoto } from './photoStore'

describe('photoStore', () => {
  it('isLocalPhoto distingue idb: de URLs', () => {
    expect(isLocalPhoto('idb:abc')).toBe(true)
    expect(isLocalPhoto('/photos/a.jpg')).toBe(false)
  })
  it('guarda e recupera um blob', async () => {
    const key = await savePhoto(new Blob(['abc'], { type: 'image/jpeg' }))
    expect(key.startsWith('idb:')).toBe(true)
    const blob = await getPhotoBlob(key)
    expect(blob).toBeDefined()
    expect(await getPhotoBlob('/photos/a.jpg')).toBeUndefined()
  })
  it('resolvePhotoUrl devolve URLs externas inalteradas', async () => {
    expect(await resolvePhotoUrl('https://x/y.jpg')).toBe('https://x/y.jpg')
    expect(await resolvePhotoUrl('idb:inexistente')).toBe('')
  })
  it('elimina e limpa', async () => {
    const key = await savePhoto(new Blob(['x']))
    await deletePhoto(key)
    expect(await getPhotoBlob(key)).toBeUndefined()
    await savePhoto(new Blob(['y']))
    await clearPhotos()
    expect(Object.keys(await exportPhotos())).toHaveLength(0)
  })
  it('importa e exporta fotografias (round-trip)', async () => {
    await clearPhotos()
    // fake-indexeddb returns structured-cloned blobs that jsdom's FileReader rejects; stub the reader.
    class FakeReader {
      result: string | null = 'data:text/plain;base64,aGVsbG8='
      error: DOMException | null = null
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      readAsDataURL() {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('FileReader', FakeReader)
    await importPhotos({ 'idb:rt-1': 'data:text/plain;base64,aGVsbG8=', 'http://ignored': 'data:text/plain;base64,aA==' })
    const blob = await getPhotoBlob('idb:rt-1')
    expect(blob).toBeDefined()
    const exported = await exportPhotos()
    expect(Object.keys(exported)).toEqual(['idb:rt-1'])
    expect(exported['idb:rt-1']).toBe('data:text/plain;base64,aGVsbG8=')
  })
  afterEach(() => vi.unstubAllGlobals())
})
