import { X } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './Button'

interface SheetProps {
  title: string
  /** Identificador junto al título, por ejemplo `#12`. */
  reference?: string
  side?: 'left' | 'right'
  /** Sin transición de entrada: sustituye a otro panel que ya estaba abierto. */
  instant?: boolean
  /** Petición de cierre: Escape, clic fuera o botón Cerrar. Quien lo usa decide si se cierra. */
  onRequestClose: () => void
  /** El navegador ha cerrado el diálogo sin pasar por `onRequestClose`. */
  onForcedClose?: () => void
  children: ReactNode
}

/** Panel modal sobre `<dialog>` nativo: atrapa el foco y lo devuelve al cerrarse. */
export function Sheet({
  title,
  reference,
  side = 'right',
  instant = false,
  onRequestClose,
  onForcedClose = onRequestClose,
  children,
}: Readonly<SheetProps>) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const onMouseDown = (event: MouseEvent) => {
      if (event.target === dialog) onRequestClose()
    }
    const onCancel = (event: Event) => {
      if (event.target !== dialog) return
      event.preventDefault()
      onRequestClose()
    }
    const onClose = () => {
      if (dialog.isConnected && !dialog.open) onForcedClose()
    }
    dialog.addEventListener('mousedown', onMouseDown)
    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('close', onClose)
    return () => {
      dialog.removeEventListener('mousedown', onMouseDown)
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('close', onClose)
    }
  }, [onRequestClose, onForcedClose])

  const entrance = {
    right: 'animate-sheet-right backdrop:animate-backdrop',
    left: 'animate-sheet-left backdrop:animate-backdrop',
  }[side]

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`fixed inset-y-0 m-0 h-dvh max-h-none max-w-none bg-surface text-ink shadow-sheet backdrop:bg-backdrop ${
        side === 'right'
          ? 'right-0 left-auto w-full border-line md:w-112 md:border-l'
          : 'left-0 w-72 border-r border-line'
      } ${instant ? '' : entrance}`}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line py-3 pr-3 pl-5">
          <h2 id={titleId} className="text-section font-semibold">
            {title}{' '}
            {reference && (
              <span className="ml-1 font-mono text-sm font-normal text-muted">{reference}</span>
            )}
          </h2>
          <IconButton icon={X} label="Cerrar" onClick={onRequestClose} />
        </header>
        {children}
      </div>
    </dialog>
  )
}

/** Zona central del panel, con su propio desplazamiento. */
export function SheetBody({ children }: Readonly<{ children: ReactNode }>) {
  return <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-5">{children}</div>
}

export function SheetFooter({ children }: Readonly<{ children: ReactNode }>) {
  return <footer className="border-t border-line bg-canvas px-5 py-3">{children}</footer>
}
