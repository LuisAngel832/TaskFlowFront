import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Circle,
  CircleCheck,
  CircleDot,
  type LucideIcon,
} from 'lucide-react'
import { Badge, Icon } from '@/components/ui'
import type { TaskPriority, TaskStatus } from '@/services/types/task'
import { PRIORITY_LABELS } from './labels'

const STATUS_ICONS: Record<TaskStatus, LucideIcon> = {
  TO_DO: Circle,
  IN_PROGRESS: CircleDot,
  DONE: CircleCheck,
}

export function StatusIcon({ status }: Readonly<{ status: TaskStatus }>) {
  return <Icon icon={STATUS_ICONS[status]} tone={status === 'TO_DO' ? 'muted' : 'accent'} />
}

const PRIORITY_ICONS: Record<TaskPriority, LucideIcon> = {
  LOW: ArrowDown,
  MEDIUM: ArrowRight,
  HIGH: ArrowUp,
}

export function PriorityBadge({ priority }: Readonly<{ priority: TaskPriority }>) {
  return (
    <Badge icon={PRIORITY_ICONS[priority]} label="Prioridad">
      {PRIORITY_LABELS[priority]}
    </Badge>
  )
}
