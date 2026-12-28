import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Button, EmptyState, ErrorState, Panel, PanelAlert } from '@/components/ui'
import { errorMessage } from '@/lib/errors'
import { applyFilters, readFilters, type TaskFilters } from './filters'
import { useChangeStatus, useTasks } from './queries'
import { TaskFiltersBar } from './TaskFiltersBar'
import { TaskList } from './TaskList'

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
  const changeStatus = useChangeStatus(projectId)
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => readFilters(params), [params])
  const view = useMemo(() => tasks && applyFilters(tasks, filters), [tasks, filters])

  const updateFilters = (changes: Partial<Record<keyof TaskFilters, string>>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) {
          if (value === 'ALL' || value === 'due') next.delete(key)
          else next.set(key, value)
        }
        return next
      },
      { replace: true },
    )

  const content = () => {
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
          title="Este proyecto no tiene tareas"
          action={
            isOwner && (
              <Button variant="primary" onClick={onCreate}>
                Crear la primera tarea
              </Button>
            )
          }
        >
          {isOwner
            ? 'Crea una con su prioridad y su fecha de vencimiento.'
            : 'Aparecerán aquí cuando el propietario las cree.'}
        </EmptyState>
      )
    }
    if (view?.visible.length === 0) {
      return (
        <EmptyState
          title="Ninguna tarea coincide con los filtros"
          action={
            <Button onClick={() => updateFilters({ status: 'ALL', priority: 'ALL' })}>
              Quitar filtros
            </Button>
          }
        />
      )
    }
    return (
      <TaskList
        tasks={view?.visible}
        onOpen={onOpen}
        onStatusChange={(task, status) => changeStatus.mutate({ task, status })}
      />
    )
  }

  return (
    <Panel label="Tareas">
      {tasks?.length !== 0 && (
        <TaskFiltersBar
          filters={filters}
          counts={view?.counts}
          onChange={(key, value) => updateFilters({ [key]: value })}
        />
      )}
      {changeStatus.isError && (
        <PanelAlert onDismiss={() => changeStatus.reset()}>
          No se pudo cambiar el estado de «{changeStatus.variables.task.taskName}».{' '}
          {errorMessage(changeStatus.error)}
        </PanelAlert>
      )}
      {content()}
    </Panel>
  )
}
