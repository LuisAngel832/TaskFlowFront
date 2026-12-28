import { request } from './http'
import type {
  ChangeStatusRequest,
  CreateTaskRequest,
  Task,
  UpdateTaskRequest,
} from './types/task'

export const taskService = {
  listByProject: (projectId: number, signal?: AbortSignal) =>
    request<Task[]>('GET', `/tasks/project/${projectId}`, { signal }),

  get: (projectId: number, taskId: number, signal?: AbortSignal) =>
    request<Task>('GET', `/tasks/${projectId}/${taskId}`, { signal }),

  create: (body: CreateTaskRequest) => request<Task>('POST', '/tasks', { body }),

  update: (taskId: number, body: UpdateTaskRequest) =>
    request<Task>('PUT', `/tasks/${taskId}`, { body }),

  remove: (taskId: number) => request<undefined>('DELETE', `/tasks/${taskId}`),

  changeStatus: (taskId: number, body: ChangeStatusRequest) =>
    request<Task>('PATCH', `/tasks/status/${taskId}`, { body }),

  assign: (taskId: number, userId: number) =>
    request<Task>('PUT', `/tasks/${taskId}/assign/${userId}`),

  unassign: (taskId: number, userId: number) =>
    request<Task>('PUT', `/tasks/${taskId}/unassign/${userId}`),
}
