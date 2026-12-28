import { useState } from 'react'
import { EmptyState, ErrorState, Sheet, SheetBody, Skeleton } from '@/components/ui'
import { ApiError } from '@/services/types/error'
import { useTask } from './queries'
import { TaskDetails } from './TaskDetails'
import { TaskForm } from './TaskForm'

interface TaskSheetProps {
  projectId: number
  /** Valor de `?task=`: `new` o el ID de una tarea. */
  taskParam: string
  isOwner: boolean
  onClose: () => void
}

function ExistingTask({
  projectId,
  taskId,
  isOwner,
  onClose,
}: Readonly<Omit<TaskSheetProps, 'taskParam'> & { taskId: number }>) {
  const { data: task, error, isFetching, refetch } = useTask(projectId, taskId)
  const [waited] = useState(!task)

  if (task && isOwner) {
    return <TaskForm projectId={projectId} task={task} instant={waited} onClose={onClose} />
  }

  return (
    <Sheet title="Tarea" reference={`#${taskId}`} onRequestClose={onClose}>
      {task ? (
        <SheetBody>
          <TaskDetails task={task} />
        </SheetBody>
      ) : (
        <TaskPending error={error} onRetry={() => void refetch()} retrying={isFetching} />
      )}
    </Sheet>
  )
}

interface TaskPendingProps {
  error: Error | null
  onRetry: () => void
  retrying: boolean
}

/** Mientras no hay tarea: carga, error con reintento o tarea que no se puede ver. */
function TaskPending({ error, onRetry, retrying }: Readonly<TaskPendingProps>) {
  const status = error instanceof ApiError ? error.status : null
  if (status === 403 || status === 404) return <TaskMissing />
  if (error) {
    return (
      <ErrorState
        title="No se pudo cargar la tarea"
        error={error}
        onRetry={onRetry}
        retrying={retrying}
      />
    )
  }
  return (
    <SheetBody>
      <output aria-label="Cargando tarea" className="flex flex-col gap-5">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-9 w-full" />
      </output>
    </SheetBody>
  )
}

function TaskMissing() {
  return (
    <EmptyState title="Esta tarea no existe">
      Puede que se haya eliminado o que pertenezca a otro proyecto.
    </EmptyState>
  )
}

export function TaskSheet({ projectId, taskParam, isOwner, onClose }: Readonly<TaskSheetProps>) {
  if (taskParam === 'new' && isOwner) return <TaskForm projectId={projectId} onClose={onClose} />

  const taskId = Number(taskParam)
  if (!Number.isSafeInteger(taskId) || taskId <= 0) {
    return (
      <Sheet title="Tarea" onRequestClose={onClose}>
        <TaskMissing />
      </Sheet>
    )
  }
  return (
    <ExistingTask projectId={projectId} taskId={taskId} isOwner={isOwner} onClose={onClose} />
  )
}
