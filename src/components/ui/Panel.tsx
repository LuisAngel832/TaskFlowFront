import type { ReactNode } from 'react'
import { Button } from './Button'

/** Superficie de una sección. Su contenido se adapta a este ancho, no al de la ventana. */
export function Panel({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <section
      aria-label={label}
      className="@container border-y border-line bg-surface md:mx-8 md:mb-8 md:rounded-panel md:border"
    >
      {children}
    </section>
  )
}

/** Error de una acción dentro del panel; el contenido sigue visible. */
export function PanelAlert({
  children,
  onDismiss,
}: Readonly<{ children: ReactNode; onDismiss: () => void }>) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-4 border-b border-line px-4 py-2 text-danger @4xl:px-5"
    >
      <p>{children}</p>
      <Button variant="ghost" onClick={onDismiss}>
        Ocultar
      </Button>
    </div>
  )
}
