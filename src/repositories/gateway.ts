import { DATA_VERSION, type Dataset } from '@/types'
import { validateDataset } from '@/services/validation'

/**
 * Persistence contract. The UI/stores only depend on this interface, so a REST
 * implementation (GET/PUT /api/dataset or per-collection endpoints) can replace
 * LocalGateway without touching components.
 */
export interface DataGateway {
  load(): Promise<Dataset>
  save(data: Dataset): Promise<void>
  reset(): Promise<Dataset>
}

const KEY = 'ridelog:dataset'

async function loadSeed(): Promise<Dataset> {
  const { buildSeed } = await import('./seed')
  return buildSeed()
}

export class LocalGateway implements DataGateway {
  async load(): Promise<Dataset> {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        // Older stored versions carried different seed content: start from the fresh seed.
        if (typeof parsed?.version === 'number' && parsed.version >= DATA_VERSION) {
          const res = validateDataset(parsed)
          if (res.ok) return res.data
          console.warn('Invalid local data, restoring demo data', res.errors)
        }
      }
    } catch (e) {
      console.warn('Could not read local data', e)
    }
    const seed = await loadSeed()
    await this.save(seed)
    return seed
  }

  async save(data: Dataset): Promise<void> {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...data, version: DATA_VERSION }))
    } catch (e) {
      console.error('Não foi possível guardar (quota?)', e)
      throw e
    }
  }

  async reset(): Promise<Dataset> {
    localStorage.removeItem(KEY)
    const seed = await loadSeed()
    await this.save(seed)
    return seed
  }
}

/** Skeleton for the future backend. Intentionally unimplemented. */
export class RestGateway implements DataGateway {
  private baseUrl: string
  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }
  async load(): Promise<Dataset> {
    const r = await fetch(`${this.baseUrl}/dataset`)
    if (!r.ok) throw new Error('API indisponível')
    const res = validateDataset(await r.json())
    if (!res.ok) throw new Error(res.errors.join('; '))
    return res.data
  }
  async save(data: Dataset): Promise<void> {
    const r = await fetch(`${this.baseUrl}/dataset`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
    if (!r.ok) throw new Error('Falha ao guardar na API')
  }
  async reset(): Promise<Dataset> {
    throw new Error('Não suportado pela API')
  }
}

export const gateway: DataGateway = new LocalGateway()
