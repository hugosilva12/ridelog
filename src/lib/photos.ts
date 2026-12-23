import catalog from '@/data/photoCatalog.json'

type Item = { id: string; path: string; alt: string }
const cat = catalog as unknown as Record<string, Item[]>

/** Deterministic pick from the curated local photo catalog. */
export const photo = (category: string, i = 0): string => {
  const list = cat[category] ?? []
  return list.length ? list[((i % list.length) + list.length) % list.length].path : ''
}
export const photoAlt = (category: string, i = 0): string => {
  const list = cat[category] ?? []
  return list.length ? list[((i % list.length) + list.length) % list.length].alt : ''
}
export const DEFAULT_COVER = photo('hero', 0)
