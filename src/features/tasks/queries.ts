import {
  hashKey,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { useEffect, useEffectEvent } from 'react'
import { taskService } from '@/services/task.service'
import type {
  CreateTaskRequest,
  Task,
  TaskStatus,
  UpdateTaskRequest,
} from '@/services/types/task'

export const taskKeys = {
  list: (projectId: number) => ['tasks', projectId] as const,
  detail: (projectId: number, taskId: number) => ['tasks', projectId, taskId] as const,
}

export function useTasks(projectId: number) {
  return useQuery({
    queryKey: taskKeys.list(projectId),
    queryFn: ({ signal }) => taskService.listByProject(projectId, signal),
  })
}

export function useTask(projectId: number, taskId: number) {
  const client = useQueryClient()
  const listKey = taskKeys.list(projectId)
  return useQuery({
    queryKey: taskKeys.detail(projectId, taskId),
    queryFn: ({ signal }) => taskService.get(projectId, taskId, signal),
    // Si la lista ya tiene la tarea, el panel se abre sin espera.
    initialData: () => client.getQueryData<Task[]>(listKey)?.find((task) => task.id === taskId),
    initialDataUpdatedAt: () => client.getQueryState(listKey)?.dataUpdatedAt,
  })
}

function patchTask(client: QueryClient, projectId: number, taskId: number, patch: Partial<Task>) {
  client.setQueryData<Task[]>(taskKeys.list(projectId), (tasks) =>
    tasks?.map((task) => (task.id === taskId ? { ...task, ...patch } : task)),
  )
  client.setQueryData<Task>(taskKeys.detail(projectId, taskId), (task) =>
    task ? { ...task, ...patch } : task,
  )
}

export interface StatusChange {
  task: Task
  status: TaskStatus
}

/** Último estado que consta en la API de las tareas con cambios en curso: a él se vuelve si fallan. */
const confirmedStatus = new Map<number, TaskStatus>()

export function changeStatusOptions(
  client: QueryClient,
  projectId: number,
): UseMutationOptions<Task, Error, StatusChange> {
  const mutationKey = ['change-status', projectId]
  const hasLaterChange = (taskId: number) =>
    client.getMutationCache().findAll({
      mutationKey,
      status: 'pending',
      predicate: ({ state }) => (state.variables as StatusChange | undefined)?.task.id === taskId,
    }).length > 1

  return {
    mutationKey,
    // En cola: si salieran a la vez, un cambio anterior podría llegar después y pisar al último.
    scope: { id: mutationKey.join(':') },
    mutationFn: ({ task, status }) =>
      taskService.changeStatus(task.id, { status }),
    onMutate: async ({ task, status }) => {
      if (!confirmedStatus.has(task.id)) confirmedStatus.set(task.id, task.status)
      await client.cancelQueries({ queryKey: taskKeys.list(projectId) })
      patchTask(client, projectId, task.id, { status })
    },
    onSuccess: (_updated, { task, status }) => {
      confirmedStatus.set(task.id, status)
    },
    // Solo se revierte esta tarea, y no si ya se ha vuelto a mover: ese cambio sigue en cola.
    onError: (_error, { task }) => {
      if (hasLaterChange(task.id)) return
      patchTask(client, projectId, task.id, {
        status: confirmedStatus.get(task.id) ?? task.status,
      })
    },
    // Solo recarga el último de la cola, para no mostrar un estado intermedio.
    onSettled: (_updated, _error, { task }) => {
      if (!hasLaterChange(task.id)) confirmedStatus.delete(task.id)
      return client.isMutating({ mutationKey }) === 1
        ? client.invalidateQueries({ queryKey: taskKeys.list(projectId) })
        : undefined
    },
  }
}

export function useChangeStatus(projectId: number) {
  return useMutation(changeStatusOptions(useQueryClient(), projectId))
}

const saveKey = (projectId: number) => ['save-task', projectId]

/** Avisa de cada tarea creada o editada en el proyecto, venga del panel que venga. */
export function useSavedTask(projectId: number, onSaved: (task: Task) => void) {
  const client = useQueryClient()
  const notify = useEffectEvent(onSaved)
  useEffect(() => {
    const key = hashKey(saveKey(projectId))
    return client.getMutationCache().subscribe((event) => {
      if (event.type !== 'updated' || event.action.type !== 'success') return
      if (hashKey(event.mutation.options.mutationKey ?? []) === key) {
        notify(event.action.data as Task)
      }
    })
  }, [client, projectId])
}

export function useCreateTask(projectId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationKey: saveKey(projectId),
    mutationFn: (body: Omit<CreateTaskRequest, 'projectId'>) =>
      taskService.create({ projectId, ...body }),
    onSuccess: (created) => {
      client.setQueryData<Task[]>(taskKeys.list(projectId), (tasks) => tasks && [...tasks, created])
      void client.invalidateQueries({ queryKey: taskKeys.list(projectId) })
    },
  })
}

export function useUpdateTask(projectId: number, taskId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationKey: saveKey(projectId),
    mutationFn: (body: UpdateTaskRequest) => taskService.update(taskId, body),
    onSuccess: (updated) => {
      patchTask(client, projectId, taskId, updated)
      void client.invalidateQueries({ queryKey: taskKeys.list(projectId) })
    },
  })
}

export function useDeleteTask(projectId: number, taskId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => taskService.remove(taskId),
    onSuccess: () => {
      client.setQueryData<Task[]>(taskKeys.list(projectId), (tasks) =>
        tasks?.filter((task) => task.id !== taskId),
      )
      void client.invalidateQueries({ queryKey: taskKeys.list(projectId), exact: true })
    },
  })
}
