import { useEffect, useRef } from 'react'

/** Autosave form drafts to localStorage (debounced). */
export function useDraft<T>(key: string, value: T, enabled = true) {
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    if (!enabled) return
    clearTimeout(t.current)
    t.current = setTimeout(() => localStorage.setItem(`ridelog:draft:${key}`, JSON.stringify(value)), 500)
    return () => clearTimeout(t.current)
  }, [key, value, enabled])
}
export const loadDraft = <T,>(key: string): T | null => {
  try { return JSON.parse(localStorage.getItem(`ridelog:draft:${key}`) ?? 'null') } catch { return null }
}
export const clearDraft = (key: string) => localStorage.removeItem(`ridelog:draft:${key}`)
