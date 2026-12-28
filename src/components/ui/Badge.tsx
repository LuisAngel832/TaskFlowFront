import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

const EMPHASIS = {
  strong: { text: 'font-medium', icon: 'inherit' },
  normal: { text: '', icon: 'muted' },
  subtle: { text: 'text-muted', icon: 'inherit' },
} as const

interface BadgeProps {
  icon: LucideIcon
  /** Contexto para lectores de pantalla: "Prioridad", "Estado"… */
  label: string
  /** Peso visual frente a otros valores del mismo conjunto. */
  emphasis?: keyof typeof EMPHASIS
  children: ReactNode
}

/** Valor de un conjunto cerrado: icono y texto, sin caja ni color de fondo. */
export function Badge({ icon, label, emphasis = 'normal', children }: Readonly<BadgeProps>) {
  const { text, icon: iconTone } = EMPHASIS[emphasis]
  return (
    <span className={`inline-flex items-center gap-1.5 ${text}`}>
      <Icon icon={icon} tone={iconTone} />
      <span className="sr-only">{label}: </span>
      {children}
    </span>
  )
}
