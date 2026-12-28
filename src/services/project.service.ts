import { request } from './http'
import type {
  AddMemberResponse,
  CreateProjectRequest,
  Member,
  Project,
  TransferOwnerRequest,
  UpdateProjectRequest,
  UpdateProjectResponse,
} from './types/project'

export const projectService = {
  list: (signal?: AbortSignal) => request<Project[]>('GET', '/projects/all', { signal }),

  get: (projectId: number, signal?: AbortSignal) =>
    request<Project>('GET', `/projects/${projectId}`, { signal }),

  create: (body: CreateProjectRequest) => request<Project>('POST', '/projects', { body }),

  update: (projectId: number, body: UpdateProjectRequest) =>
    request<UpdateProjectResponse>('PUT', `/projects/${projectId}`, { body }),

  /** Elimina el proyecto y todas sus tareas. Sin barra final: con ella solo saldrías del proyecto. */
  remove: (projectId: number) => request<undefined>('DELETE', `/projects/${projectId}`),

  members: (projectId: number, signal?: AbortSignal) =>
    request<Member[]>('GET', `/projects/${projectId}/members`, { signal }),

  addMember: (projectId: number, userEmail: string) =>
    request<AddMemberResponse>('POST', `/projects/${projectId}`, { query: { userEmail } }),

  /** El propietario expulsa a un miembro, o un miembro sale usando su propio ID. */
  removeMember: (projectId: number, userId: number) =>
    request<undefined>('DELETE', `/projects/${projectId}/members/${userId}`),

  transferOwnership: (body: TransferOwnerRequest) =>
    request<Project>('PUT', '/projects/transfer-project', { body }),
}
