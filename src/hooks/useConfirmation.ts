import { useCallback, useEffect, useRef, useState } from 'react'

/** Confirmación pendiente de un formulario. Al cancelarla, el foco vuelve a donde estaba. */
export function useConfirmation<T extends string>() {
  const [confirming, setConfirming] = useState<T | null>(null)
  const returnFocusTo = useRef<Element | null>(null)

  const confirm = useCallback((action: T) => {
    returnFocusTo.current = document.activeElement
    setConfirming(action)
  }, [])
  const cancel = useCallback(() => setConfirming(null), [])

  useEffect(() => {
    if (confirming === null && returnFocusTo.current instanceof HTMLElement) {
      returnFocusTo.current.focus()
      returnFocusTo.current = null
    }
  }, [confirming])

  return { confirming, confirm, cancel }
}
