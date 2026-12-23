import { t } from '@/i18n'
import { Pencil, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/stores/dataStore'
import { toast, useUiStore } from '@/stores/uiStore'
import type { Motorcycle } from '@/types'
import { MotorcycleForm, type MotorcycleFormValues } from './MotorcycleForm'

export function AddBikeModal({ open, onClose, ownerId }: { open: boolean; onClose: () => void; ownerId: string }) {
  const add = useDataStore((s) => s.addMotorcycle)
  const submit = (v: MotorcycleFormValues) => {
    add({ ...v, ownerId })
    toast(t('garage.added'), 'success')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={t('garage.add')} wide>
      {open && <MotorcycleForm onSubmit={submit} onCancel={onClose} submitLabel={t('garage.addSubmit')} />}
    </Modal>
  )
}

/** Edit / set primary / delete buttons for one motorcycle (owner only). */
export function BikeActions({ bike, onDeleted }: { bike: Motorcycle; onDeleted?: () => void }) {
  const [editing, setEditing] = useState(false)
  const update = useDataStore((s) => s.updateMotorcycle)
  const setPrimary = useDataStore((s) => s.setPrimaryMotorcycle)
  const remove = useDataStore((s) => s.deleteMotorcycle)
  const label = bike.nickname || `${bike.brand} ${bike.model}`

  const save = (v: MotorcycleFormValues) => {
    update(bike.id, v)
    if (v.isPrimary && !bike.isPrimary) setPrimary(bike.ownerId, bike.id)
    toast(t('garage.updated'), 'success')
    setEditing(false)
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" icon={<Pencil size={16} />} onClick={() => setEditing(true)}>{t('common.edit')}</Button>
        {!bike.isPrimary && (
          <Button size="sm" variant="outline" icon={<Star size={16} />} onClick={() => { setPrimary(bike.ownerId, bike.id); toast(t('garage.nowPrimary', { name: label }), 'success') }}>{t('garage.setPrimary')}</Button>
        )}
        <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" icon={<Trash2 size={16} />}
          onClick={() => useUiStore.getState().askConfirm({
            title: t('garage.removeTitle'),
            message: t('garage.removeMsg', { name: label }),
            confirmLabel: t('garage.remove'),
            onConfirm: () => { remove(bike.id); toast(t('garage.removed'), 'info'); onDeleted?.() },
          })}>{t('garage.remove')}</Button>
      </div>
      <Modal open={editing} onClose={() => setEditing(false)} title={t('garage.edit')} wide>
        {editing && <MotorcycleForm initial={bike} onSubmit={save} onCancel={() => setEditing(false)} />}
      </Modal>
    </>
  )
}
