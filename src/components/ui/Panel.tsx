import type { ReactNode } from 'react'
import { Button } from './Button'
import { Notice } from './Notice'

/**
 * Superficie de una sección. Su contenido se adapta a este ancho, no al de la ventana.
 * Dentro de otra sección, la separación la pone ella.
 */
export function Panel({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <section
      aria-label={label}
      className="@container border-y border-line bg-surface md:mb-8 md:rounded-panel md:in-[section]:mb-0 md:border"
    >
      {children}
    </section>
  )
}

/** Error de una acción sobre el contenido, que sigue visible debajo. */
export function PanelAlert({
  children,
  onRetry,
  onDismiss,
}: Readonly<{ children: ReactNode; onRetry?: () => void; onDismiss: () => void }>) {
  return (
    <div className="px-4 md:px-0">
      <Notice
        tone="danger"
        action={
          <div className="flex gap-1">
            {onRetry && <Button onClick={onRetry}>Reintentar</Button>}
            <Button variant="ghost" onClick={onDismiss}>
              Ocultar
            </Button>
          </div>
        }
      >
        {children}
      </Notice>
    </div>
  )
}
