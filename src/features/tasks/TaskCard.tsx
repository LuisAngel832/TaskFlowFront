import { TriangleAlert } from 'lucide-react'
import { BoardCard, Icon, Text } from '@/components/ui'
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

interface TaskCardProps {
  task: Task
  onOpen: (taskId: string) => void
  onStatusChange: (task: Task, status: TaskStatus) => void
}

export function TaskCard({ task, onOpen, onStatusChange }: Readonly<TaskCardProps>) {
  return (
    <BoardCard
      title={task.taskName}
      reference={`#${task.id}`}
      muted={task.status === 'DONE'}
      onOpen={() => onOpen(String(task.id))}
      control={
        <StatusSelect compact task={task} onChange={(status) => onStatusChange(task, status)} />
      }
    >
      <PriorityBadge priority={task.priority} />
      <DueDate task={task} />
    </BoardCard>
  )
}
