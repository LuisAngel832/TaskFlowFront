import { oneOf } from './one-of'

export const THEMES = ['system', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

/** También la lee index.html, antes de pintar. */
const STORAGE_KEY = 'taskflow.theme'
const listeners = new Set<() => void>()

const readTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}
const toTheme = (value: string | null): Theme => oneOf(THEMES, value) ?? 'system'

let current: Theme = 'system'
export const getTheme = () => current

function apply(theme: Theme) {
  current = theme
  const { dataset } = document.documentElement
  if (theme === 'system') delete dataset.theme
  else dataset.theme = theme
  paintBrowserBar()
  for (const listener of listeners) listener()
}

/** La barra del navegador móvil toma el fondo de la página. */
function paintBrowserBar() {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(document.body).backgroundColor)
}

export function setTheme(theme: Theme) {
  try {
    if (theme === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Sin almacenamiento, dura hasta cerrar la página.
  }
  apply(theme)
}

export function subscribeToTheme(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Aplica el tema guardado y sigue los cambios del sistema y de otras pestañas. */
export function startTheme() {
  apply(toTheme(readTheme()))
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintBrowserBar)
  addEventListener('storage', ({ key }) => {
    // `key` es null cuando se vacía todo el almacenamiento.
    if (key === STORAGE_KEY || key === null) apply(toTheme(readTheme()))
  })
}
