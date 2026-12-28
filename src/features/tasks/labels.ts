import type { TaskPriority, TaskStatus } from '@/services/types/task'

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TO_DO: 'Pendiente',
  IN_PROGRESS: 'En progreso',
  DONE: 'Hecha',
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: 'Baja',
  MEDIUM: 'Media',
  HIGH: 'Alta',
}
