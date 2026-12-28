const STORAGE_KEY = 'taskflow.token'

export type SessionEnd = 'expired' | 'signed-out'

const listeners = new Set<() => void>()
let lastEnd: SessionEnd | null = null

function notify() {
  for (const listener of listeners) listener()
}

export function getToken(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

/** Por qué terminó la última sesión, si terminó desde que se abrió la página. */
export function getSessionEnd(): SessionEnd | null {
  return lastEnd
}

export function startSession(token: string): void {
  localStorage.setItem(STORAGE_KEY, token)
  lastEnd = null
  notify()
}

export function endSession(reason: SessionEnd): void {
  localStorage.removeItem(STORAGE_KEY)
  lastEnd = reason
  notify()
}

/** Avisa cuando la sesión se abre, caduca o se cierra, también desde otra pestaña. */
export function subscribeToSession(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', ({ key }) => {
    // `key` es null cuando se vacía todo el almacenamiento.
    if (key !== STORAGE_KEY && key !== null) return
    lastEnd = getToken() ? null : 'signed-out'
    notify()
  })
}
