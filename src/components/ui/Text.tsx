import { createElement, type ComponentProps } from 'react'

const SIZES = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  section: 'text-section',
  xl: 'text-xl',
} as const
const TONES = { ink: 'text-ink', muted: 'text-muted', danger: 'text-danger' } as const
const WEIGHTS = { medium: 'font-medium', semibold: 'font-semibold' } as const

type TextTag = 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'time'

type TextProps<T extends TextTag> = Omit<ComponentProps<T>, 'ref'> & {
  as?: T
  /** Sin indicar, tamaño, tono y peso se heredan. */
  size?: keyof typeof SIZES
  tone?: keyof typeof TONES
  weight?: keyof typeof WEIGHTS
  /** Fuente monoespaciada: IDs y recuentos. */
  mono?: boolean
  /** Cifras de ancho fijo: fechas y cantidades en columna. */
  numeric?: boolean
}

export function Text<T extends TextTag = 'p'>({
  as,
  size,
  tone,
  weight,
  mono,
  numeric,
  className = '',
  ...props
}: TextProps<T>) {
  const classes = [
    size && SIZES[size],
    tone && TONES[tone],
    weight && WEIGHTS[weight],
    mono && 'font-mono',
    numeric && 'tabular-nums',
    className,
  ]
  return createElement(as ?? 'p', { ...props, className: classes.filter(Boolean).join(' ') })
}
