export const TASK_STATUSES = ['TO_DO', 'IN_PROGRESS', 'DONE'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export interface Task {
  id: number
  taskName: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  /** Fecha local sin zona horaria; los segundos pueden venir omitidos: `2026-02-01T10:00`. */
  dueDate: string
  projectId: number
}

export interface CreateTaskRequest {
  projectId: number
  title: string
  description?: string
  priority: TaskPriority
  /** `yyyy-MM-ddTHH:mm:ss` */
  dueDate: string
  assigneeEmail?: string
}

/** Los campos omitidos conservan su valor actual. */
export interface UpdateTaskRequest {
  title?: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
  /** `yyyy-MM-dd HH:mm:ss`: con espacio, a diferencia de la creación. */
  dueDate?: string
}

export interface ChangeStatusRequest {
  status: TaskStatus
}
