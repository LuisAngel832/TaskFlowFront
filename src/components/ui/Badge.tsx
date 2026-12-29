import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

const EMPHASIS = {
  strong: { text: 'font-medium', icon: 'inherit' },
  normal: { text: '', icon: 'muted' },
  subtle: { text: 'text-muted', icon: 'inherit' },
} as const

const TONES = {
  neutral: 'bg-surface text-ink',
  progress: 'bg-progress-soft text-progress',
  done: 'bg-done-soft text-done',
} as const

interface BadgeProps {
  icon: LucideIcon
  /** Contexto para lectores de pantalla: "Prioridad", "Estado"… */
  label: string
  /** Peso visual frente a otros valores del mismo conjunto. */
  emphasis?: keyof typeof EMPHASIS
  /** Color de un estado: lo muestra como etiqueta, igual que un `Select` compacto. */
  tone?: keyof typeof TONES
  children: ReactNode
}

/** Valor de un conjunto cerrado: icono y texto. Solo un estado lleva fondo. */
export function Badge({ icon, label, emphasis = 'normal', tone, children }: Readonly<BadgeProps>) {
  const { text, icon: iconTone } = EMPHASIS[emphasis]
  const tag = tone ? `rounded-control px-2 py-0.5 ${TONES[tone]}` : ''
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${text} ${tag}`}>
      <Icon icon={icon} tone={tone ? 'inherit' : iconTone} />
      <span className="sr-only">{label}: </span>
      {children}
    </span>
  )
}
