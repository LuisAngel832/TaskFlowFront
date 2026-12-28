import { useMemo } from 'react'
import { DataList, Text, type DataListColumn } from '@/components/ui'
import { formatDueDate } from '@/lib/dates'
import type { Task, TaskStatus } from '@/services/types/task'
import { PriorityBadge } from './badges'
import { isOverdue } from './filters'
import { StatusSelect } from './StatusSelect'

function DueDate({ task }: { task: Task }) {
  const overdue = isOverdue(task)
  return (
    <Text
      as="time"
      dateTime={task.dueDate}
      numeric
      tone={overdue ? 'danger' : undefined}
      weight={overdue ? 'medium' : undefined}
    >
      <span className="sr-only">Vencimiento: </span>
      {overdue && 'Vencida, '}
      {formatDueDate(task.dueDate)}
    </Text>
  )
}

interface TaskListProps {
  /** Sin datos todavía, muestra el esqueleto. */
  tasks: Task[] | undefined
  onOpen: (taskId: string) => void
  onStatusChange: (task: Task, status: TaskStatus) => void
}

export function TaskList({ tasks, onOpen, onStatusChange }: TaskListProps) {
  const columns = useMemo<DataListColumn<Task>[]>(
    () => [
      {
        header: 'Prioridad',
        width: '6rem',
        cell: (task) => <PriorityBadge priority={task.priority} />,
      },
      { header: 'Vence', width: '9rem', cell: (task) => <DueDate task={task} /> },
      {
        header: 'Estado',
        width: '9rem',
        control: true,
        cell: (task) => (
          <StatusSelect quiet task={task} onChange={(status) => onStatusChange(task, status)} />
        ),
      },
    ],
    [onStatusChange],
  )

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
