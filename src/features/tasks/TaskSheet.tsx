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
}: Omit<TaskSheetProps, 'taskParam'> & { taskId: number }) {
  const { data: task, error, isFetching, refetch } = useTask(projectId, taskId)

  if (task && isOwner) return <TaskForm projectId={projectId} task={task} onClose={onClose} />

  const status = error instanceof ApiError ? error.status : null
  return (
    <Sheet title="Tarea" reference={`#${taskId}`} onRequestClose={onClose}>
      {task ? (
        <SheetBody>
          <TaskDetails task={task} />
        </SheetBody>
      ) : status === 403 || status === 404 ? (
        <TaskMissing />
      ) : error ? (
        <ErrorState
          title="No se pudo cargar la tarea"
          error={error}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      ) : (
        <SheetBody>
          <div role="status" aria-label="Cargando tarea" className="flex flex-col gap-5">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </SheetBody>
      )}
    </Sheet>
  )
}

function TaskMissing() {
  return (
    <EmptyState title="Esta tarea no existe">
      Puede que se haya eliminado o que pertenezca a otro proyecto.
    </EmptyState>
  )
}

export function TaskSheet({ projectId, taskParam, isOwner, onClose }: TaskSheetProps) {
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
