import { oneOf } from '@/lib/one-of'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '@/services/types/task'

export const TASK_SORTS = ['due', 'priority', 'recent'] as const
export type TaskSort = (typeof TASK_SORTS)[number]

export interface TaskFilters {
  status: TaskStatus | 'ALL'
  priority: TaskPriority | 'ALL'
  sort: TaskSort
}

export function readFilters(params: URLSearchParams): TaskFilters {
  return {
    status: oneOf(TASK_STATUSES, params.get('status')) ?? 'ALL',
    priority: oneOf(TASK_PRIORITIES, params.get('priority')) ?? 'ALL',
    sort: oneOf(TASK_SORTS, params.get('sort')) ?? 'due',
  }
}

const byDue = (a: Task, b: Task) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id

const COMPARATORS: Record<TaskSort, (a: Task, b: Task) => number> = {
  due: byDue,
  priority: (a, b) =>
    TASK_PRIORITIES.indexOf(b.priority) - TASK_PRIORITIES.indexOf(a.priority) || byDue(a, b),
  recent: (a, b) => b.id - a.id,
}

export interface TaskView {
  visible: Task[]
  /** Recuento por estado tras aplicar el filtro de prioridad. */
  counts: Record<TaskStatus | 'ALL', number>
}

export function applyFilters(tasks: Task[], { status, priority, sort }: TaskFilters): TaskView {
  const matching = priority === 'ALL' ? tasks : tasks.filter((task) => task.priority === priority)
  const counts = { ALL: matching.length, TO_DO: 0, IN_PROGRESS: 0, DONE: 0 }
  for (const task of matching) counts[task.status] += 1

  const visible = matching
    .filter((task) => status === 'ALL' || task.status === status)
    .sort(COMPARATORS[sort])
  return { visible, counts }
}

export function isOverdue(task: Task, now = new Date()): boolean {
  return task.status !== 'DONE' && new Date(task.dueDate) < now
}
