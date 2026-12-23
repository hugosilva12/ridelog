import { describe, expect, it } from 'vitest'
import { buildFixture } from '@/test/fixtures'
import { getPhotoBlob } from '@/repositories/photoStore'
import { parseBackup, type BackupFile } from './backup'

describe('parseBackup', () => {
  it('rejeita JSON inválido', async () => {
    const r = await parseBackup('{nope')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors[0]).toMatch(/JSON/)
  })
  it('rejeita dataset inválido', async () => {
    expect((await parseBackup('{"app":"ridelog","dataset":{}}')).ok).toBe(false)
    expect((await parseBackup('42')).ok).toBe(false)
  })
  it('aceita dataset simples', async () => {
    const r = await parseBackup(JSON.stringify(buildFixture()))
    expect(r.ok).toBe(true)
  })
  it('aceita backup completo e importa fotografias', async () => {
    const backup: BackupFile = {
      app: 'ridelog', exportedAt: new Date().toISOString(), dataset: buildFixture(),
      photos: { 'idb:backup-1': 'data:text/plain;base64,aGVsbG8=' },
    }
    const r = await parseBackup(JSON.stringify(backup))
    expect(r.ok).toBe(true)
    expect(await getPhotoBlob('idb:backup-1')).toBeDefined()
  })
})
