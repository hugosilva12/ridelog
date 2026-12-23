import { create } from 'zustand'

export interface Toast { id: number; message: string; tone: 'success' | 'error' | 'info' }
export interface ConfirmRequest { title: string; message: string; confirmLabel?: string; onConfirm: () => void }

interface UiState {
  toasts: Toast[]
  toast: (message: string, tone?: Toast['tone']) => void
  dismiss: (id: number) => void
  confirm: ConfirmRequest | null
  askConfirm: (c: ConfirmRequest) => void
  closeConfirm: () => void
  quickEntryOpen: boolean
  setQuickEntryOpen: (v: boolean) => void
}

let n = 0
export const useUiStore = create<UiState>((set, get) => ({
  toasts: [],
  toast: (message, tone = 'success') => {
    const id = ++n
    set({ toasts: [...get().toasts, { id, message, tone }] })
    setTimeout(() => get().dismiss(id), 3500)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  confirm: null,
  askConfirm: (c) => set({ confirm: c }),
  closeConfirm: () => set({ confirm: null }),
  quickEntryOpen: false,
  setQuickEntryOpen: (v) => set({ quickEntryOpen: v }),
}))

export const toast = (m: string, tone?: Toast['tone']) => useUiStore.getState().toast(m, tone)
