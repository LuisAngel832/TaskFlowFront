import { TriangleAlert } from 'lucide-react'
import { useMemo } from 'react'
import { DataList, Icon, Text, type DataListColumn } from '@/components/ui'
import { formatDueDate, formatShortDate } from '@/lib/dates'
import type { Task, TaskStatus } from '@/services/types/task'
import { PriorityBadge } from './badges'
import { isOverdue } from './filters'
import { StatusSelect } from './StatusSelect'

function DueDate({ task }: Readonly<{ task: Task }>) {
  const overdue = isOverdue(task)
  // En una tarea hecha ya no importa cuánto falta.
  const date = task.status === 'DONE' ? formatShortDate(task.dueDate) : formatDueDate(task.dueDate)
  return (
    <Text
      as="time"
      dateTime={task.dueDate}
      numeric
      tone={overdue ? 'danger' : undefined}
      weight={overdue ? 'medium' : undefined}
      className="inline-flex items-center gap-1.5"
    >
      {overdue && <Icon icon={TriangleAlert} />}
      <span>
        <span className="sr-only">Vencimiento: </span>
        {overdue ? `Vencida, ${date.toLowerCase()}` : date}
      </span>
    </Text>
  )
}

type StatusChange = (task: Task, status: TaskStatus) => void

const taskColumns = (onStatusChange: StatusChange): DataListColumn<Task>[] => [
  {
    header: 'Prioridad',
    width: '6rem',
    cell: (task) => <PriorityBadge priority={task.priority} />,
  },
  { header: 'Vence', width: '10.5rem', cell: (task) => <DueDate task={task} /> },
  {
    header: 'Estado',
    width: '9rem',
    control: true,
    cell: (task) => (
      <StatusSelect compact task={task} onChange={(status) => onStatusChange(task, status)} />
    ),
  },
]

interface TaskListProps {
  /** Sin datos todavía, muestra el esqueleto. */
  tasks: Task[] | undefined
  onOpen: (taskId: string) => void
  onStatusChange: StatusChange
}

export function TaskList({ tasks, onOpen, onStatusChange }: Readonly<TaskListProps>) {
  const columns = useMemo(() => taskColumns(onStatusChange), [onStatusChange])

  return (
    <DataList
      items={tasks}
      loadingLabel="Cargando tareas"
      title={{
        header: 'Título',
        text: (task) => task.taskName,
        onOpen: (task) => onOpen(String(task.id)),
        muted: (task) => task.status === 'DONE',
      }}
      columns={columns}
    />
  )
}
