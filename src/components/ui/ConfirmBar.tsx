import { useEffect, useRef } from 'react'
import { Button } from './Button'

interface ConfirmBarProps {
  message: string
  confirmLabel: string
  cancelLabel: string
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmación en línea. Al aparecer, el foco va a la opción segura. */
export function ConfirmBar({
  message,
  confirmLabel,
  cancelLabel,
  loading,
  onConfirm,
  onCancel,
}: Readonly<ConfirmBarProps>) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  useEffect(() => cancelRef.current?.focus(), [])

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <p role="alert" className="mr-auto">
        {message}
      </p>
      <Button ref={cancelRef} onClick={onCancel} disabled={loading}>
        {cancelLabel}
      </Button>
      <Button variant="danger" onClick={onConfirm} loading={loading}>
        {confirmLabel}
      </Button>
    </div>
  )
}
