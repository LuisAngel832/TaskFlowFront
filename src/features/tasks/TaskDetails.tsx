import { Description, DescriptionList, Notice, Text } from '@/components/ui'
import { formatDueDateLong } from '@/lib/dates'
import { errorMessage } from '@/lib/errors'
import type { Task } from '@/services/types/task'
import { PriorityBadge } from './badges'
import { useChangeStatus } from './queries'
import { StatusSelect } from './StatusSelect'

/** Vista de un miembro: la API solo le permite cambiar el estado. */
export function TaskDetails({ task }: Readonly<{ task: Task }>) {
  const changeStatus = useChangeStatus(task.projectId)

  return (
    <div>
      <Text as="h3" size="section" weight="semibold" className="wrap-anywhere">
        {task.taskName}
      </Text>
      <Text tone="muted" className="mt-2 wrap-anywhere whitespace-pre-line">
        {task.description || 'Sin descripción.'}
      </Text>
      <div className="my-6 flex flex-col gap-4">
        {changeStatus.isError && (
          <Notice tone="danger">
            No se pudo cambiar el estado. {errorMessage(changeStatus.error)}
          </Notice>
        )}
        <DescriptionList>
          <Description term="Estado">
            <StatusSelect
              task={task}
              onChange={(status) => changeStatus.mutate({ task, status })}
            />
          </Description>
          <Description term="Prioridad">
            <PriorityBadge priority={task.priority} />
          </Description>
          <Description term="Vence">
            <time dateTime={task.dueDate}>{formatDueDateLong(task.dueDate)}</time>
          </Description>
        </DescriptionList>
      </div>
      <Text size="sm" tone="muted">
        Solo el propietario del proyecto puede editar los demás datos.
      </Text>
    </div>
  )
}
