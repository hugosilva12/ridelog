import { t } from '@/i18n'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, XCircle } from 'lucide-react'
import { useUiStore } from '@/stores/uiStore'
import { Button } from './Button'
import { Modal } from './Modal'

export function Toasts() {
  const toasts = useUiStore((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[4000] flex flex-col items-center gap-2 px-4 lg:bottom-8" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ y: 20, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-asphalt px-5 py-3 text-sm font-medium text-paper shadow-lift">
            {t.tone === 'success' ? <CheckCircle2 size={18} className="text-orange" /> : t.tone === 'error' ? <XCircle size={18} className="text-red-400" /> : <Info size={18} className="text-sand" />}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function ConfirmHost() {
  const { confirm, closeConfirm } = useUiStore()
  return (
    <Modal open={!!confirm} onClose={closeConfirm} title={confirm?.title ?? ''}>
      <p className="text-slate">{confirm?.message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={closeConfirm}>{t('common.cancel')}</Button>
        <Button variant="danger" onClick={() => { confirm?.onConfirm(); closeConfirm() }}>{confirm?.confirmLabel ?? t('common.delete')}</Button>
      </div>
    </Modal>
  )
}
