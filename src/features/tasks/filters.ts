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
  /** Columna visible cuando no caben las tres; no filtra. */
  status: TaskStatus
  priority: TaskPriority | 'ALL'
  sort: TaskSort
  /** Texto buscado en el título. */
  q: string
}

export const DEFAULT_FILTERS: TaskFilters = { status: 'TO_DO', priority: 'ALL', sort: 'due', q: '' }

export function readFilters(params: URLSearchParams): TaskFilters {
  return {
    status: oneOf(TASK_STATUSES, params.get('status')) ?? DEFAULT_FILTERS.status,
    priority: oneOf(TASK_PRIORITIES, params.get('priority')) ?? DEFAULT_FILTERS.priority,
    sort: oneOf(TASK_SORTS, params.get('sort')) ?? DEFAULT_FILTERS.sort,
    q: params.get('q') ?? DEFAULT_FILTERS.q,
  }
}

/** Sin mayúsculas ni tildes: «diseno» encuentra «Diseño». */
const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

const byDue = (a: Task, b: Task) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id

const COMPARATORS: Record<TaskSort, (a: Task, b: Task) => number> = {
  due: byDue,
  priority: (a, b) =>
    TASK_PRIORITIES.indexOf(b.priority) - TASK_PRIORITIES.indexOf(a.priority) || byDue(a, b),
  recent: (a, b) => b.id - a.id,
}

export interface TaskView {
  /** Tareas de todas las columnas, ya ordenadas. */
  visible: Task[]
  /** Recuento por estado tras aplicar la búsqueda y el filtro de prioridad. */
  counts: Record<TaskStatus, number>
}

export function applyFilters(tasks: Task[], { priority, sort, q }: TaskFilters): TaskView {
  const text = normalize(q)
  const matching = tasks.filter(
    (task) =>
      (priority === 'ALL' || task.priority === priority) && normalize(task.taskName).includes(text),
  )
  const counts = { TO_DO: 0, IN_PROGRESS: 0, DONE: 0 }
  for (const task of matching) counts[task.status] += 1
  return { visible: matching.toSorted(COMPARATORS[sort]), counts }
}

/** Avance del proyecto entero, sin contar los filtros. */
export function summarize(tasks: Task[], now = new Date()) {
  return {
    done: tasks.filter(({ status }) => status === 'DONE').length,
    overdue: tasks.filter((task) => isOverdue(task, now)).length,
    total: tasks.length,
  }
}

export function isOverdue(task: Task, now = new Date()): boolean {
  return task.status !== 'DONE' && new Date(task.dueDate) < now
}
