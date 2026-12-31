import { ListPlus, MoveRight, TriangleAlert, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  Button,
  EmptyState,
  ErrorState,
  Icon,
  Notice,
  Panel,
  PanelAlert,
  Progress,
  Skeleton,
  Text,
} from '@/components/ui'
import { useUrlText } from '@/hooks/useUrlText'
import { errorMessage } from '@/lib/errors'
import type { Task, TaskStatus } from '@/services/types/task'
import {
  applyFilters,
  DEFAULT_FILTERS,
  readFilters,
  summarize,
  type TaskFilters,
} from './filters'
import { STATUS_LABELS } from './labels'
import { useSavedTask, useTasks } from './queries'
import { TaskBoard } from './TaskBoard'
import { TaskFiltersBar } from './TaskFiltersBar'
import { useTaskMoves } from './useTaskMoves'

const HIGHLIGHT_MS = 1800

const FIRST_STEPS = [
  {
    icon: ListPlus,
    title: 'Crea las tareas',
    text: 'Cada una con su prioridad y su fecha de vencimiento.',
  },
  {
    icon: UserPlus,
    title: 'Agrega a tu equipo',
    text: 'En Ajustes, con el correo de cada persona.',
  },
  {
    icon: MoveRight,
    title: 'Muévelas al avanzar',
    text: 'De Pendiente a En progreso y a Hecha.',
  },
]

function TasksProgress({ tasks }: Readonly<{ tasks: Task[] }>) {
  const { done, overdue, total } = summarize(tasks)
  return (
    <Progress label="Tareas hechas" value={done} max={total}>
      <Text as="span" weight="medium">
        {done} de {total} {total === 1 ? 'hecha' : 'hechas'}
      </Text>
      {overdue > 0 && (
        <Text as="span" tone="danger" weight="medium" className="flex items-center gap-1.5">
          <Icon icon={TriangleAlert} />
          {overdue} {overdue === 1 ? 'vencida' : 'vencidas'}
        </Text>
      )}
    </Progress>
  )
}

interface TasksSectionProps {
  projectId: number
  isOwner: boolean
  onOpen: (taskId: string) => void
  onCreate: () => void
}

export function TasksSection({
  projectId,
  isOwner,
  onOpen,
  onCreate,
}: Readonly<TasksSectionProps>) {
  const { data: tasks, error, isFetching, refetch } = useTasks(projectId)
  const { move, failed, dismiss, announcement } = useTaskMoves(projectId)
  const [params, setParams] = useSearchParams()
  const urlFilters = useMemo(() => readFilters(params), [params])
  const [q, setQ] = useUrlText(urlFilters.q)
  const filters = useMemo(() => ({ ...urlFilters, q }), [urlFilters, q])
  const view = useMemo(() => tasks && applyFilters(tasks, filters), [tasks, filters])

  /** Última tarea guardada, hasta que cambian los filtros. */
  const [saved, setSaved] = useState<Task | null>(null)
  const [highlighted, setHighlighted] = useState<{ id: number } | null>(null)
  // Manda sobre la URL hasta que se elige otra pestaña: al guardar, esta aún se está actualizando.
  const [savedColumn, setSavedColumn] = useState<TaskStatus | null>(null)
  const activeStatus = savedColumn ?? filters.status
  const savedIsHidden =
    saved !== null &&
    tasks?.some(({ id }) => id === saved.id) &&
    !view?.visible.some(({ id }) => id === saved.id)

  useSavedTask(projectId, (task) => {
    setSaved(task)
    setHighlighted({ id: task.id })
    setSavedColumn(task.status)
  })

  useEffect(() => {
    if (!highlighted) return
    const timer = setTimeout(() => setHighlighted(null), HIGHLIGHT_MS)
    return () => clearTimeout(timer)
  }, [highlighted])

  const moveTask = (task: Task, status: TaskStatus) => {
    setHighlighted({ id: task.id })
    void move(task, status)
  }

  const updateFilters = (changes: Partial<Record<keyof TaskFilters, string>>) => {
    setSaved(null)
    if (changes.status) setSavedColumn(null)
    if (changes.q !== undefined) setQ(changes.q)
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) {
          if (value === DEFAULT_FILTERS[key as keyof TaskFilters]) next.delete(key)
          else next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  }

  // Sin resultados o con el aviso de abajo, el botón ya está en el mensaje.
  const canClear =
    (filters.priority !== 'ALL' || filters.q.trim() !== '') &&
    Boolean(view?.visible.length) &&
    !savedIsHidden
  const clearFilters = () => updateFilters({ priority: 'ALL', q: '' })

  const message = () => {
    if (!view && error) {
      return (
        <ErrorState
          title="No se pudieron cargar las tareas"
          error={error}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      )
    }
    if (tasks?.length === 0) {
      return (
        <EmptyState
          title={isOwner ? 'Pon en marcha el proyecto' : 'Este proyecto no tiene tareas'}
          steps={isOwner ? FIRST_STEPS : undefined}
          action={
            isOwner && (
              <Button variant="primary" onClick={onCreate}>
                Crear la primera tarea
              </Button>
            )
          }
        >
          {!isOwner && 'Aparecerán aquí cuando el propietario las cree.'}
        </EmptyState>
      )
    }
    if (view?.visible.length === 0) {
      return (
        <EmptyState
          title="Ninguna tarea coincide con los filtros"
          action={
            <Button onClick={clearFilters}>Quitar filtros</Button>
          }
        />
      )
    }
    return null
  }
  const instead = message()

  return (
    <section aria-label="Tareas" className="flex flex-col gap-4 pb-6 md:pb-8">
      {(tasks ? tasks.length > 0 : !error) && (
        <div className="px-4 md:px-0">
          {tasks ? <TasksProgress tasks={tasks} /> : <Skeleton className="h-5 w-48" />}
        </div>
      )}
      {tasks?.length !== 0 && (
        <Panel label="Filtros">
          <TaskFiltersBar
            filters={{ ...filters, status: activeStatus }}
            counts={view?.counts}
            onChange={(key, value) => updateFilters({ [key]: value })}
            onClear={canClear ? clearFilters : undefined}
          />
        </Panel>
      )}
      {failed.map(({ task, status, error: moveError }) => (
        <PanelAlert
          key={task.id}
          onRetry={() => moveTask(tasks?.find(({ id }) => id === task.id) ?? task, status)}
          onDismiss={() => dismiss(task.id)}
        >
          No se pudo mover «{task.taskName}» a {STATUS_LABELS[status]}. {errorMessage(moveError)}
        </PanelAlert>
      ))}
      <output className="sr-only">{announcement}</output>
      {/* Con el panel abierto, los lectores de pantalla no oirían el aviso. */}
      <output className="sr-only">
        {saved && !params.has('task') && `«${saved.taskName}» guardada.`}
      </output>
      {savedIsHidden && (
        <div className="px-4 md:px-0">
          <Notice
            tone="info"
            action={
              <Button
                onClick={() => {
                  clearFilters()
                  setHighlighted({ id: saved.id })
                }}
              >
                Quitar filtros
              </Button>
            }
          >
            «{saved.taskName}» se ha guardado, pero los filtros la ocultan.
          </Notice>
        </div>
      )}
      {instead ? (
        <Panel label="Aviso">{instead}</Panel>
      ) : (
        <TaskBoard
          tasks={view?.visible}
          activeStatus={activeStatus}
          highlightedId={highlighted?.id}
          onOpen={onOpen}
          onMove={moveTask}
        />
      )}
    </section>
  )
}
