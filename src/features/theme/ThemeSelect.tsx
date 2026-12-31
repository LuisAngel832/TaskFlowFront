import { useSyncExternalStore } from 'react'
import { ActionSelect } from '@/components/ui'
import { getTheme, setTheme, subscribeToTheme, THEMES, type Theme } from '@/lib/theme'

const LABELS: Record<Theme, string> = {
  system: 'Como el sistema',
  light: 'Claro',
  dark: 'Oscuro',
}

export function ThemeSelect() {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme)
  return (
    <ActionSelect
      text="Tema"
      aria-label="Tema de color"
      options={THEMES}
      labels={LABELS}
      value={theme}
      onChange={(event) => setTheme(event.target.value as Theme)}
    />
  )
}
