import { TriangleAlert } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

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
    <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
      <p role="alert" className="mr-auto flex gap-2 font-medium">
        <span className="flex h-5 items-center text-danger">
          <Icon icon={TriangleAlert} />
        </span>
        <span className="min-w-0 wrap-anywhere">{message}</span>
      </p>
      <div className="flex gap-2">
        <Button ref={cancelRef} onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  )
}
