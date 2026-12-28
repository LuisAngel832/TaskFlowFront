import { Select } from '@/components/ui'
import { TASK_STATUSES, type Task, type TaskStatus } from '@/services/types/task'
import { StatusIcon } from './badges'
import { STATUS_LABELS } from './labels'

interface StatusSelectProps {
  task: Task
  quiet?: boolean
  onChange: (status: TaskStatus) => void
}

export function StatusSelect({ task, quiet, onChange }: Readonly<StatusSelectProps>) {
  return (
    <Select
      aria-label={`Estado de ${task.taskName}`}
      options={TASK_STATUSES}
      labels={STATUS_LABELS}
      quiet={quiet}
      icon={<StatusIcon status={task.status} />}
      value={task.status}
      onChange={(event) => onChange(event.target.value as TaskStatus)}
    />
  )
}
