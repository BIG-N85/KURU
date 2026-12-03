import { X } from '@phosphor-icons/react'
import { useEffect, type FormEvent, type ReactNode } from 'react'

type Props = { title: string; children: ReactNode; onClose: () => void; onSubmit?: (event: FormEvent<HTMLFormElement>) => void; submitLabel?: string }

export function Modal({ title, children, onClose, onSubmit, submitLabel = 'Save' }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-heading"><h2 id="modal-title" className="heading-5">{title}</h2><button className="icon-btn" aria-label="Close dialog" onClick={onClose}><X size={19} /></button></div>
      {onSubmit ? <form onSubmit={onSubmit}>{children}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary">{submitLabel}</button></div></form> : children}
    </section>
  </div>
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span className="caption-1">{label}</span>{children}</label>
}
