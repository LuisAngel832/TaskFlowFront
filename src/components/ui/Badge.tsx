import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

interface BadgeProps {
  icon: LucideIcon
  /** Contexto para lectores de pantalla: "Prioridad", "Estado"… */
  label: string
  children: ReactNode
}

/** Valor de un conjunto cerrado: icono y texto, sin caja ni color de fondo. */
export function Badge({ icon, label, children }: Readonly<BadgeProps>) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon icon={icon} tone="muted" />
      <span className="sr-only">{label}: </span>
      {children}
    </span>
  )
}
