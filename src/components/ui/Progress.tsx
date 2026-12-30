import type { ReactNode } from 'react'

interface ProgressProps {
  /** Qué mide la barra, para lectores de pantalla. */
  label: string
  value: number
  max: number
  /** Las mismas cifras en texto: la barra nunca va sola. */
  children: ReactNode
}

/** Avance de un conjunto, en una línea. */
export function Progress({ label, value, max, children }: Readonly<ProgressProps>) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm tabular-nums">
      <div className="flex flex-wrap items-center gap-x-3">{children}</div>
      <progress
        aria-label={label}
        value={value}
        max={max}
        className="h-1.5 min-w-16 flex-1 appearance-none overflow-hidden rounded-control border-none bg-line md:max-w-60 [&::-moz-progress-bar]:bg-done [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-done [&::-webkit-progress-value]:transition-all"
      />
    </div>
  )
}
