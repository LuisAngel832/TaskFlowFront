import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { controlBase, controlBox, controlHeight, targetHeight } from './control'

/** Color del valor elegido. Acompaña siempre a su texto y a su icono. */
const TONES = {
  neutral: {
    text: 'text-ink',
    box: controlBox,
  },
  progress: {
    text: 'text-progress',
    box: 'border-progress bg-progress-soft hover:border-ink',
  },
  done: {
    text: 'text-done',
    box: 'border-done bg-done-soft hover:border-ink',
  },
} as const
export type SelectTone = keyof typeof TONES

interface SelectProps<T extends string> extends Omit<ComponentProps<'select'>, 'children'> {
  options: readonly T[]
  labels: Record<T, string>
  icon?: ReactNode
  tone?: SelectTone
}

export function Select<T extends string>({
  options,
  labels,
  icon,
  tone = 'neutral',
  className = '',
  ...props
}: Readonly<SelectProps<T>>) {
  const { text, box } = TONES[tone]
  const start = icon ? 'pl-8.5' : 'pl-3'

  return (
    <span
      className={`relative inline-flex w-full items-center transition-colors ${text} ${className}`}
    >
      <select
        className={`relative truncate ${controlBase} ${controlHeight} appearance-none ${box} pr-8 ${start}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-surface font-normal text-ink">
            {labels[option]}
          </option>
        ))}
      </select>
      {icon && (
        <span className="pointer-events-none absolute left-2.5">{icon}</span>
      )}
      <ChevronDown
        aria-hidden
        size={16}
        strokeWidth={1.5}
        className="pointer-events-none absolute right-2.5 text-muted"
      />
    </span>
  )
}

interface ActionSelectProps<T extends string> extends Omit<ComponentProps<'select'>, 'children'> {
  /** Texto visible. El `aria-label` debe empezar por él y decir sobre qué actúa. */
  text: string
  options: readonly T[]
  labels: Readonly<Record<T, string>>
}

/** Acción con varias opciones, como «Mover». Parece un botón y se maneja como un `<select>`. */
export function ActionSelect<T extends string>({
  text,
  options,
  labels,
  ...props
}: Readonly<ActionSelectProps<T>>) {
  return (
    <span className="relative inline-flex">
      <select className="peer absolute inset-0 size-full appearance-none opacity-0" {...props}>
        {options.map((option) => (
          <option key={option} value={option} className="bg-surface text-ink">
            {labels[option]}
          </option>
        ))}
      </select>
      <span
        aria-hidden
        className={`pointer-events-none inline-flex ${targetHeight} items-center gap-1 rounded-control px-2 text-sm font-medium text-muted transition-colors peer-hover:bg-sunken peer-hover:text-ink peer-focus-visible:bg-sunken peer-focus-visible:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-accent`}
      >
        {text}
        <ChevronDown size={16} strokeWidth={1.5} />
      </span>
    </span>
  )
}
