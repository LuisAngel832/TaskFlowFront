import { TriangleAlert } from 'lucide-react'
import { ActionSelect, BoardCard, Icon, Text } from '@/components/ui'
import { formatDueDate, formatShortDate } from '@/lib/dates'
import { TASK_STATUSES, type Task, type TaskStatus } from '@/services/types/task'
import { PriorityBadge } from './badges'
import { isOverdue } from './filters'
import { STATUS_LABELS } from './labels'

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
        <ActionSelect
          text="Mover"
          aria-label={`Mover «${task.taskName}» a otra columna`}
          options={TASK_STATUSES}
          labels={STATUS_LABELS}
          value={task.status}
          onChange={(event) => onStatusChange(task, event.target.value as TaskStatus)}
        />
      }
    >
      <PriorityBadge priority={task.priority} />
      <DueDate task={task} />
    </BoardCard>
  )
}
