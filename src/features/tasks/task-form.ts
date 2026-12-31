import { z } from 'zod'
import { splitApiDate, toCreateDueDate, toDateInput, toUpdateDueDate } from '@/lib/dates'
import type { FieldError } from '@/lib/form-errors'
import { ApiError } from '@/services/types/error'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type CreateTaskRequest,
  type Task,
  type UpdateTaskRequest,
} from '@/services/types/task'

export const TITLE_MAX = 100

/** Los mensajes coinciden con los de la API para que el usuario vea siempre el mismo texto. */
const baseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'El título de la tarea no puede estar vacío')
    .max(TITLE_MAX, 'El título de la tarea no puede superar los 100 caracteres'),
  description: z.string(),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  date: z.string().min(1, 'La fecha de vencimiento no puede estar vacía'),
  time: z.string().min(1, 'Indica la hora'),
  assigneeEmail: z.union([z.literal(''), z.email('El correo electrónico no es válido')]),
})

export type TaskFormValues = z.infer<typeof baseSchema>

export const editTaskSchema = baseSchema

export const createTaskSchema = baseSchema.refine(
  ({ date, time }) => new Date(`${date}T${time}`) > new Date(),
  {
    path: ['date'],
    message: 'La fecha de vencimiento debe ser futura',
    when: ({ value }) => {
      const { date, time } = value as TaskFormValues
      return Boolean(date && time)
    },
  },
)

/** Accesos para no abrir el calendario, en días desde hoy. */
export const QUICK_DATES = [
  { label: 'Hoy', days: 0 },
  { label: 'Mañana', days: 1 },
  { label: 'En una semana', days: 7 },
] as const

/** Conserva la hora elegida, salvo que ese día ya haya pasado: entonces, la última. */
export function quickDueDate(days: number, time: string, now = new Date()) {
  const date = toDateInput(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days))
  const usable = time !== '' && new Date(`${date}T${time}`) > now
  return { date, time: usable ? time : '23:59' }
}

export function toFormValues(task?: Task): TaskFormValues {
  if (!task) {
    return {
      title: '',
      description: '',
      status: 'TO_DO',
      priority: 'MEDIUM',
      date: '',
      time: '18:00',
      assigneeEmail: '',
    }
  }
  return {
    title: task.taskName,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    ...splitApiDate(task.dueDate),
    assigneeEmail: '',
  }
}

export function toCreateRequest(values: TaskFormValues): Omit<CreateTaskRequest, 'projectId'> {
  return {
    title: values.title,
    priority: values.priority,
    dueDate: toCreateDueDate(values.date, values.time),
    ...(values.description && { description: values.description }),
    ...(values.assigneeEmail && { assigneeEmail: values.assigneeEmail }),
  }
}

/** Solo incluye lo que el usuario ha cambiado. */
export function toUpdateRequest(
  values: TaskFormValues,
  dirty: Partial<Record<keyof TaskFormValues, boolean>>,
): UpdateTaskRequest {
  return {
    ...(dirty.title && { title: values.title }),
    ...(dirty.description && { description: values.description }),
    ...(dirty.status && { status: values.status }),
    ...(dirty.priority && { priority: values.priority }),
    ...((dirty.date || dirty.time) && { dueDate: toUpdateDueDate(values.date, values.time) }),
  }
}

const API_FIELDS: Record<string, keyof TaskFormValues> = {
  title: 'title',
  description: 'description',
  status: 'status',
  priority: 'priority',
  dueDate: 'date',
  assigneeEmail: 'assigneeEmail',
}

/** Reglas de negocio que la API devuelve como error general aunque afectan a un campo. */
const MESSAGE_FIELDS: Record<string, keyof TaskFormValues> = {
  'La fecha de vencimiento debe ser futura': 'date',
  'El usuario asignado no es miembro del proyecto': 'assigneeEmail',
}

export type FormError = FieldError<keyof TaskFormValues>

export function toFormErrors(error: unknown): FormError[] {
  if (!(error instanceof ApiError)) return [['root', 'Ocurrió un error inesperado.']]
  if (error.detail.kind === 'validation') {
    return Object.entries(error.detail.fieldErrors).map(([field, message]) => [
      API_FIELDS[field] ?? 'root',
      message,
    ])
  }
  return [[MESSAGE_FIELDS[error.message] ?? 'root', error.message]]
}
