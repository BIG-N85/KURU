import { Warning } from '@phosphor-icons/react'
import { Modal } from './Modal'

export function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onClose, busy = false }: { title: string; message: string; confirmLabel?: string; onConfirm: () => void; onClose: () => void; busy?: boolean }) {
  return <Modal title={title} onClose={onClose} busy={busy}>
    <div className="confirm-content"><span className="confirm-icon"><Warning size={20} /></span><p className="body-6">{message}</p></div>
    <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose} disabled={busy}>Cancel</button><button type="button" className="button button-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : confirmLabel}</button></div>
  </Modal>
}
