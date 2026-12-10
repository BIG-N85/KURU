import { X } from '@phosphor-icons/react'
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

type Props = { title: string; children: ReactNode; onClose: () => void; onSubmit?: (event: FormEvent<HTMLFormElement>) => void; submitLabel?: string; busy?: boolean }

export function Modal({ title, children, onClose, onSubmit, submitLabel = 'Save', busy = false }: Props) {
  const dialogRef = useRef<HTMLElement>(null)
  const closeTimer = useRef<number | null>(null)
  const closeCallback = useRef(onClose)
  const closingRef = useRef(false)
  const returnFocusRef = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null)
  const [closing, setClosing] = useState(false)
  closeCallback.current = onClose
  const requestClose = useCallback(() => {
    if (closingRef.current || busy) return
    closingRef.current = true
    setClosing(true)
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180
    closeTimer.current = window.setTimeout(() => closeCallback.current(), delay)
  }, [busy])

  useEffect(() => {
    const focusTarget = dialogRef.current?.querySelector<HTMLElement>('[autofocus]') ?? dialogRef.current?.querySelector<HTMLElement>('button, input, select, textarea')
    focusTarget?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); requestClose(); return }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); if (closeTimer.current !== null) window.clearTimeout(closeTimer.current); returnFocusRef.current?.focus() }
  }, [requestClose])
  return <div className={`modal-backdrop ${closing ? 'is-closing' : ''}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) requestClose() }}>
    <section className={`modal ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={dialogRef}>
      <div className="modal-heading"><h2 id="modal-title" className="heading-5">{title}</h2><button className="icon-btn" aria-label="Close dialog" onClick={requestClose} disabled={busy}><X size={19} /></button></div>
      {onSubmit ? <form onSubmit={onSubmit}>{children}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={requestClose} disabled={busy}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button></div></form> : children}
    </section>
  </div>
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span className="caption-1">{label}</span>{children}</label>
}
