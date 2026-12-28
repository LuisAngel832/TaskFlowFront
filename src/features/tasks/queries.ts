import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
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

export function useChangeStatus(projectId: number) {
  const client = useQueryClient()
  const mutationKey = ['change-status', projectId]
  return useMutation({
    mutationKey,
    // En cola: si salieran a la vez, un cambio anterior podría llegar después y pisar al último.
    scope: { id: mutationKey.join(':') },
    mutationFn: ({ task, status }: { task: Task; status: TaskStatus }) =>
      taskService.changeStatus(task.id, { status }),
    onMutate: async ({ task, status }) => {
      await client.cancelQueries({ queryKey: taskKeys.list(projectId) })
      patchTask(client, projectId, task.id, { status })
    },
    // Solo se revierte esta tarea: puede haber otros cambios en curso.
    onError: (_error, { task }) =>
      patchTask(client, projectId, task.id, { status: task.status }),
    // Solo recarga el último de la cola, para no mostrar un estado intermedio.
    onSettled: () =>
      client.isMutating({ mutationKey }) === 1
        ? client.invalidateQueries({ queryKey: taskKeys.list(projectId) })
        : undefined,
  })
}

export function useCreateTask(projectId: number) {
  const client = useQueryClient()
  return useMutation({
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
