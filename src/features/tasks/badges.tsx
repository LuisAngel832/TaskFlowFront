import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Circle,
  CircleCheck,
  CircleDot,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentProps } from 'react'
import { Badge, Icon, type SelectTone } from '@/components/ui'
import type { TaskPriority, TaskStatus } from '@/services/types/task'
import { PRIORITY_LABELS, STATUS_LABELS } from './labels'

const STATUS_ICONS: Record<TaskStatus, LucideIcon> = {
  TO_DO: Circle,
  IN_PROGRESS: CircleDot,
  DONE: CircleCheck,
}

const STATUS_TONES: Record<TaskStatus, SelectTone> = {
  TO_DO: 'neutral',
  IN_PROGRESS: 'progress',
  DONE: 'done',
}

/** Icono y color de un estado, para el `Select` que lo muestra. */
export const statusLook = (status: TaskStatus) => ({
  icon: <Icon icon={STATUS_ICONS[status]} />,
  tone: STATUS_TONES[status],
})

/** Estado como texto, por ejemplo en la cabecera de su columna. */
export function StatusBadge({ status }: Readonly<{ status: TaskStatus }>) {
  return (
    <Badge
      icon={STATUS_ICONS[status]}
      tone={STATUS_TONES[status]}
      label="Estado"
      emphasis="strong"
    >
      {STATUS_LABELS[status]}
    </Badge>
  )
}

type Emphasis = ComponentProps<typeof Badge>['emphasis']

const PRIORITY_LOOKS: Record<TaskPriority, { icon: LucideIcon; emphasis: Emphasis }> = {
  LOW: { icon: ArrowDown, emphasis: 'subtle' },
  MEDIUM: { icon: ArrowRight, emphasis: 'normal' },
  HIGH: { icon: ArrowUp, emphasis: 'strong' },
}

export function PriorityBadge({ priority }: Readonly<{ priority: TaskPriority }>) {
  return (
    <Badge label="Prioridad" {...PRIORITY_LOOKS[priority]}>
      {PRIORITY_LABELS[priority]}
    </Badge>
  )
}
