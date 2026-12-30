import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { useEffect } from 'react'
import { taskKeys } from '@/features/tasks/queries'
import { projectService } from '@/services/project.service'
import { taskService } from '@/services/task.service'
import type { Project, UpdateProjectRequest } from '@/services/types/project'

export const projectKeys = {
  all: ['projects'] as const,
  detail: (projectId: number) => ['projects', projectId] as const,
  members: (projectId: number) => ['projects', projectId, 'members'] as const,
}

/** La API no garantiza el orden: sin esto, la barra lateral podría cambiar entre cargas. */
const byId = (projects: Project[]) => projects.toSorted((a, b) => a.id - b.id)

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.all,
    queryFn: ({ signal }) => projectService.list(signal),
    select: byId,
  })
}

const projectOptions = (projectId: number) =>
  queryOptions({
    queryKey: projectKeys.detail(projectId),
    queryFn: ({ signal }) => projectService.get(projectId, signal),
  })

export function useProject(projectId: number) {
  const client = useQueryClient()
  return useQuery({
    ...projectOptions(projectId),
    // Si la lista ya lo tiene, su cabecera se ve sin espera; la API confirma que sigue existiendo.
    placeholderData: () =>
      client.getQueryData<Project[]>(projectKeys.all)?.find(({ id }) => id === projectId),
  })
}

/** Lo justo para no pedir un proyecto al pasar de largo por su enlace. */
const HOVER_MS = 80

/** Pide el proyecto y sus tareas al apuntar o enfocar cualquier enlace que lleve a él. */
export function useProjectPrefetch() {
  const client = useQueryClient()
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const prefetch = ({ target }: Event) => {
      clearTimeout(timer)
      const link = target instanceof Element && target.closest('a[href^="/projects/"]')
      const projectId = Number(link && link.getAttribute('href')?.split('/')[2])
      if (!Number.isSafeInteger(projectId) || projectId <= 0) return
      timer = setTimeout(() => {
        void client.prefetchQuery(projectOptions(projectId))
        void client.prefetchQuery({
          queryKey: taskKeys.list(projectId),
          queryFn: ({ signal }) => taskService.listByProject(projectId, signal),
        })
      }, HOVER_MS)
    }
    document.addEventListener('pointerover', prefetch)
    document.addEventListener('focusin', prefetch)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('pointerover', prefetch)
      document.removeEventListener('focusin', prefetch)
    }
  }, [client])
}

export function useCreateProject() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: projectService.create,
    onSuccess: (created) => {
      client.setQueryData<Project>(projectKeys.detail(created.id), created)
      client.setQueryData<Project[]>(projectKeys.all, (projects) => projects && [...projects, created])
      void client.invalidateQueries({ queryKey: projectKeys.all, exact: true })
    },
  })
}

function patchProject(client: QueryClient, projectId: number, patch: Partial<Project>) {
  client.setQueryData<Project[]>(projectKeys.all, (projects) =>
    projects?.map((project) => (project.id === projectId ? { ...project, ...patch } : project)),
  )
  client.setQueryData<Project>(projectKeys.detail(projectId), (project) =>
    project ? { ...project, ...patch } : project,
  )
}

export function useUpdateProject(projectId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateProjectRequest) => projectService.update(projectId, body),
    onSuccess: ({ name, description }) =>
      patchProject(client, projectId, { projectName: name, description }),
  })
}

export function useTransferProject(projectId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (newOwnerEmail: string) =>
      projectService.transferOwnership({ projectId, newOwnerEmail }),
    onSuccess: ({ ownerEmail }) => {
      patchProject(client, projectId, { ownerEmail })
      void client.invalidateQueries({ queryKey: projectKeys.members(projectId) })
    },
  })
}

export function useMembers(projectId: number) {
  return useQuery({
    queryKey: projectKeys.members(projectId),
    queryFn: ({ signal }) => projectService.members(projectId, signal),
  })
}

/** Terminan cuando la lista de miembros ya está al día. */
export function useAddMember(projectId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (email: string) => projectService.addMember(projectId, email),
    onSuccess: () => client.invalidateQueries({ queryKey: projectKeys.members(projectId) }),
  })
}

export function useRemoveMember(projectId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (userId: number) => projectService.removeMember(projectId, userId),
    onSuccess: () => client.invalidateQueries({ queryKey: projectKeys.members(projectId) }),
  })
}

/**
 * Eliminar el proyecto o salir de él: en ambos casos deja de ser accesible.
 * `goAway` se ejecuta antes de olvidar sus datos, para no volver a pedirlos con la página abierta.
 */
export function useAbandonProject(
  projectId: number,
  abandon: () => Promise<unknown>,
  goAway: () => Promise<void> | void,
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: abandon,
    onSuccess: async () => {
      client.setQueryData<Project[]>(projectKeys.all, (projects) =>
        projects?.filter((project) => project.id !== projectId),
      )
      await goAway()
      client.removeQueries({ queryKey: projectKeys.detail(projectId) })
      client.removeQueries({ queryKey: taskKeys.list(projectId) })
    },
  })
}
