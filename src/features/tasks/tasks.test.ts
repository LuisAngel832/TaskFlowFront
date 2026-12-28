import { describe, expect, it } from 'vitest'
import { ApiError } from '@/services/types/error'
import type { Task } from '@/services/types/task'
import { formatDueDate } from '@/lib/dates'
import { applyFilters, isOverdue, readFilters } from './filters'
import {
  createTaskSchema,
  toCreateRequest,
  toFormErrors,
  toFormValues,
  toUpdateRequest,
} from './task-form'

const task = (id: number, patch: Partial<Task> = {}): Task => ({
  id,
  taskName: `Tarea ${id}`,
  description: null,
  status: 'TO_DO',
  priority: 'LOW',
  dueDate: '2026-02-01T10:00',
  projectId: 1,
  ...patch,
})

describe('filtros', () => {
  const tasks = [
    task(1, { dueDate: '2026-03-01T10:00', priority: 'HIGH' }),
    task(2, { dueDate: '2026-02-01T10:00:30', status: 'DONE' }),
    task(3, { dueDate: '2026-02-01T10:00', priority: 'HIGH' }),
  ]
  const run = (query: string) => applyFilters(tasks, readFilters(new URLSearchParams(query)))
  const ids = (query: string) => run(query).visible.map(({ id }) => id)

  it('ordena por vencimiento, prioridad o antigüedad', () => {
    expect(ids('')).toEqual([3, 2, 1])
    expect(ids('sort=priority')).toEqual([3, 1, 2])
    expect(ids('sort=recent')).toEqual([3, 2, 1])
  })

  it('el recuento por estado respeta el filtro de prioridad', () => {
    expect(run('priority=HIGH&status=DONE')).toEqual({
      visible: [],
      counts: { ALL: 2, TO_DO: 2, IN_PROGRESS: 0, DONE: 0 },
    })
  })

  it('ignora valores desconocidos en la URL', () => {
    expect(ids('status=NOPE&priority=x&sort=y')).toHaveLength(3)
  })

  it('busca en el título sin distinguir tildes ni mayúsculas, y el recuento lo respeta', () => {
    const named = [
      task(1, { taskName: 'Diseño de la portada' }),
      task(2, { taskName: 'Revisar DISEÑO', status: 'DONE' }),
      task(3, { taskName: 'Textos legales' }),
    ]
    const search = (q: string) => applyFilters(named, readFilters(new URLSearchParams({ q })))
    expect(search(' diseno ').counts).toEqual({ ALL: 2, TO_DO: 1, IN_PROGRESS: 0, DONE: 1 })
    expect(search('').visible).toHaveLength(3)
    expect(search('.*').visible).toEqual([])
  })

  it('el vencimiento es relativo solo durante la próxima semana', () => {
    const now = new Date('2026-12-27T23:30')
    const due = (date: string) => formatDueDate(`${date}T00:15`, now)
    expect(due('2026-12-27')).toBe('Hoy')
    expect(due('2026-12-28')).toBe('Mañana')
    expect(due('2027-01-03')).toBe('En 7 días')
    expect(due('2027-01-04')).toBe('4 ene 2027')
    expect(due('2026-12-26')).toBe('26 dic')
  })

  it('una tarea hecha nunca está vencida', () => {
    const now = new Date('2026-06-01T00:00')
    expect(isOverdue(task(1), now)).toBe(true)
    expect(isOverdue(task(1, { status: 'DONE' }), now)).toBe(false)
  })
})

describe('formulario', () => {
  const values = { ...toFormValues(), title: 'Nueva', date: '2099-02-01', time: '10:30' }

  it('usa el formato de fecha de cada endpoint', () => {
    expect(toCreateRequest(values).dueDate).toBe('2099-02-01T10:30:00')
    expect(toUpdateRequest(values, { time: true })).toEqual({ dueDate: '2099-02-01 10:30:00' })
  })

  it('al crear omite los opcionales vacíos', () => {
    expect(toCreateRequest(values)).toEqual({
      title: 'Nueva',
      priority: 'MEDIUM',
      dueDate: '2099-02-01T10:30:00',
    })
  })

  it('al editar permite vaciar la descripción', () => {
    expect(toUpdateRequest(values, { description: true })).toEqual({ description: '' })
  })

  it('valida todos los campos a la vez', () => {
    const { error } = createTaskSchema.safeParse({ ...toFormValues(), assigneeEmail: 'x' })
    expect(error?.issues.map(({ path }) => path[0]).sort()).toEqual([
      'assigneeEmail',
      'date',
      'title',
    ])
  })

  it('rechaza fechas pasadas aunque haya otros errores', () => {
    const { error } = createTaskSchema.safeParse({ ...values, title: ' ', date: '2020-01-01' })
    expect(error?.issues.map(({ path }) => path[0]).sort()).toEqual(['date', 'title'])
  })

  it('lleva cada error de la API a su campo', () => {
    const http = (message: string) => new ApiError({ kind: 'http', status: 400, message })
    expect(toFormErrors(http('La fecha de vencimiento debe ser futura'))[0]?.[0]).toBe('date')
    expect(toFormErrors(http('El usuario asignado no es miembro del proyecto'))[0]?.[0]).toBe(
      'assigneeEmail',
    )
    expect(toFormErrors(http('Otro'))).toEqual([['root', 'Otro']])
    expect(
      toFormErrors(new ApiError({ kind: 'validation', status: 400, fieldErrors: { dueDate: 'x' } })),
    ).toEqual([['date', 'x']])
  })
})
