import { Board, type BoardColumn } from '@/components/ui'
import { TASK_STATUSES, type Task, type TaskStatus } from '@/services/types/task'
import { StatusBadge } from './badges'
import { TaskCard } from './TaskCard'

const COLUMNS: BoardColumn<TaskStatus>[] = TASK_STATUSES.map((status) => ({
  id: status,
  heading: <StatusBadge status={status} />,
}))

interface TaskBoardProps {
  /** Sin datos todavía, muestra el esqueleto. */
  tasks: Task[] | undefined
  /** Columna visible cuando no caben las tres. */
  activeStatus: TaskStatus
  highlightedId?: number
  onOpen: (taskId: string) => void
  onMove: (task: Task, status: TaskStatus) => void
}

export function TaskBoard({
  tasks,
  activeStatus,
  highlightedId,
  onOpen,
  onMove,
}: Readonly<TaskBoardProps>) {
  return (
    <Board
      items={tasks}
      loadingLabel="Cargando tareas"
      columns={COLUMNS}
      columnOf={(task) => task.status}
      activeColumn={activeStatus}
      emptyLabel="Sin tareas"
      highlightedId={highlightedId}
      onMove={onMove}
    >
      {(task) => <TaskCard task={task} onOpen={onOpen} onStatusChange={onMove} />}
    </Board>
  )
}
