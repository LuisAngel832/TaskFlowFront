import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { controlBase, controlBox, controlHeight } from './control'

/** Color del valor elegido. Acompaña siempre a su texto y a su icono. */
const TONES = {
  neutral: {
    text: 'text-ink',
    box: controlBox,
    tag: 'before:border-line hover:before:border-field',
  },
  progress: {
    text: 'text-progress',
    box: 'border-progress bg-progress-soft hover:border-ink',
    tag: 'before:border-progress-soft before:bg-progress-soft hover:before:border-progress',
  },
  done: {
    text: 'text-done',
    box: 'border-done bg-done-soft hover:border-ink',
    tag: 'before:border-done-soft before:bg-done-soft hover:before:border-done',
  },
} as const
export type SelectTone = keyof typeof TONES

/** La etiqueta visible es más baja que el control, que conserva su altura para pulsarlo. */
const TAG =
  'before:absolute before:inset-x-0 before:inset-y-1 before:rounded-control before:border before:transition-colors pointer-coarse:before:inset-y-1.5'

interface SelectProps<T extends string> extends Omit<ComponentProps<'select'>, 'children'> {
  options: readonly T[]
  labels: Record<T, string>
  icon?: ReactNode
  tone?: SelectTone
  /** Etiqueta compacta: para repetirlo en cada fila de una lista. */
  compact?: boolean
}

export function Select<T extends string>({
  options,
  labels,
  icon,
  tone = 'neutral',
  compact = false,
  className = '',
  ...props
}: Readonly<SelectProps<T>>) {
  const { text, box, tag } = TONES[tone]
  const start = icon ? 'pl-8.5' : 'pl-3'
  const shape = compact
    ? 'border-transparent bg-transparent pr-7 pl-7.5 font-medium'
    : `${box} pr-8 ${start}`
  const background = compact ? `${TAG} ${tag}` : ''

  return (
    <span
      className={`relative inline-flex w-full items-center transition-colors ${text} ${background} ${className}`}
    >
      <select
        className={`relative truncate ${controlBase} ${controlHeight} appearance-none ${shape}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-surface font-normal text-ink">
            {labels[option]}
          </option>
        ))}
      </select>
      {icon && (
        <span className={`pointer-events-none absolute ${compact ? 'left-2' : 'left-2.5'}`}>
          {icon}
        </span>
      )}
      <ChevronDown
        aria-hidden
        size={16}
        strokeWidth={1.5}
        className={`pointer-events-none absolute ${compact ? 'right-1.5' : 'right-2.5 text-muted'}`}
      />
    </span>
  )
}
