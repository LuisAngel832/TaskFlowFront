import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { EmptyState, ErrorState, Panel, TextLink } from '@/components/ui'
import { useCurrentUser } from '@/features/auth/queries'
import { ApiError } from '@/services/types/error'
import type { Project } from '@/services/types/project'
import { useProject } from './queries'

export interface ProjectContext {
  projectId: number
  /** Sin datos todavía, está cargando. */
  project: Project | undefined
  isOwner: boolean
}

interface ProjectBoundaryProps {
  children: (context: ProjectContext) => ReactNode
}

/** Mensaje que ocupa el lugar de la página. */
function ProjectMessage({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="pt-6 md:pt-8">
      <Panel label="Proyecto">{children}</Panel>
    </div>
  )
}

function ProjectUnavailable({ forbidden }: Readonly<{ forbidden: boolean }>) {
  return (
    <ProjectMessage>
      <EmptyState
        title={forbidden ? 'No tienes acceso a este proyecto' : 'Este proyecto no existe'}
        action={<TextLink to="/">Volver a mis proyectos</TextLink>}
      >
        {forbidden
          ? 'Solo pueden verlo su propietario y sus miembros.'
          : 'Puede que se haya eliminado o que el enlace sea incorrecto.'}
      </EmptyState>
    </ProjectMessage>
  )
}

function LoadedProject({ projectId, children }: ProjectBoundaryProps & { projectId: number }) {
  const { data: user } = useCurrentUser()
  const { data: project, error, isFetching, refetch } = useProject(projectId)

  const status = error instanceof ApiError ? error.status : null
  if (status === 403 || status === 404) return <ProjectUnavailable forbidden={status === 403} />

  if (error && !project) {
    return (
      <ProjectMessage>
        <ErrorState
          title="No se pudo cargar el proyecto"
          error={error}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      </ProjectMessage>
    )
  }

  const isOwner = Boolean(project && user && project.ownerEmail === user.email)
  return children({ projectId, project, isOwner })
}

/** Carga el proyecto de la URL y resuelve los errores comunes a todas sus páginas. */
export function ProjectBoundary({ children }: Readonly<ProjectBoundaryProps>) {
  const { projectId } = useParams()
  const id = Number(projectId)
  if (!Number.isSafeInteger(id) || id <= 0) return <ProjectUnavailable forbidden={false} />
  return (
    <LoadedProject key={id} projectId={id}>
      {children}
    </LoadedProject>
  )
}
