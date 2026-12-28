import { useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/**
 * Texto que se escribe en un campo y se guarda en la URL con `replace`.
 * La URL se actualiza con retraso, así que mientras se escribe manda el campo;
 * en cualquier otra navegación, como «Atrás» o un enlace, manda la URL.
 */
export function useUrlText(urlValue: string) {
  const { key } = useLocation()
  const navigation = useNavigationType()
  const [text, setText] = useState(urlValue)
  const [seenKey, setSeenKey] = useState(key)

  if (key !== seenKey) {
    setSeenKey(key)
    if (navigation !== 'REPLACE') setText(urlValue)
  }
  return [text, setText] as const
}
