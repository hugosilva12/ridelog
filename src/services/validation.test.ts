import { describe, expect, it } from 'vitest'
import { buildFixture } from '@/test/fixtures'
import { buildSeed } from '@/repositories/seed'
import { checkIntegrity, validateDataset } from './validation'

describe('validateDataset', () => {
  it('aceita um dataset válido', () => {
    const r = validateDataset(buildFixture())
    expect(r.ok).toBe(true)
  })
  it('aceita os seeds de demonstração', () => {
    const r = validateDataset(buildSeed())
    expect(r.ok, r.ok ? '' : r.errors.join('\n')).toBe(true)
  })
  it('rejeita lixo e campos em falta', () => {
    expect(validateDataset(null).ok).toBe(false)
    expect(validateDataset({}).ok).toBe(false)
    const d = buildFixture() as unknown as Record<string, unknown>
    delete d.trips
    const r = validateDataset(d)
    expect(r.ok).toBe(false)
  })
  it('rejeita tipos errados (enum e coordenadas)', () => {
    const d = buildFixture()
    d.expenses[0].category = 'nada' as never
    expect(validateDataset(d).ok).toBe(false)
    const e = buildFixture()
    e.tripEntries[0].lat = 123
    expect(validateDataset(e).ok).toBe(false)
  })
  it('deteta integridade referencial', () => {
    const d = buildFixture()
    d.tripEntries[0].tripId = 'inexistente'
    d.expenses[0].tripId = 'inexistente'
    const r = validateDataset(d)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.some((m) => m.includes('viagem inexistente'))).toBe(true)
    expect(checkIntegrity(buildFixture())).toEqual([])
  })
})
