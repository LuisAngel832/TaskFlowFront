import { useCallback, useRef, useState } from 'react'
import type { Task, TaskStatus } from '@/services/types/task'
import { STATUS_LABELS } from './labels'
import { useChangeStatus, type StatusChange } from './queries'

export interface FailedMove extends StatusChange {
  error: unknown
}

/** Mueve tareas entre columnas y recuerda los movimientos que la API rechazó. */
export function useTaskMoves(projectId: number) {
  const { mutateAsync } = useChangeStatus(projectId)
  const [failed, setFailed] = useState<FailedMove[]>([])
  const [announcement, setAnnouncement] = useState('')
  const latest = useRef(new Map<number, StatusChange>())

  const dismiss = useCallback(
    (taskId: number) => setFailed((moves) => moves.filter(({ task }) => task.id !== taskId)),
    [],
  )

  const move = useCallback(
    async (task: Task, status: TaskStatus) => {
      if (task.status === status) return dismiss(task.id)
      const change = { task, status }
      latest.current.set(task.id, change)
      dismiss(task.id)
      setAnnouncement(`«${task.taskName}» movida a ${STATUS_LABELS[status]}.`)
      try {
        await mutateAsync(change)
      } catch (error) {
        // Si la tarea se ha vuelto a mover, solo cuenta el último resultado.
        if (latest.current.get(task.id) !== change) return
        setAnnouncement('')
        setFailed((moves) => [...moves, { ...change, error }])
      }
    },
    [dismiss, mutateAsync],
  )

  return { move, failed, dismiss, announcement }
}
