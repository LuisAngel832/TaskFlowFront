import { Button, NavItem, Skeleton, Text } from '@/components/ui'
import { errorMessage } from '@/lib/errors'
import { useProjects } from './queries'

function NavContent({ onNavigate }: Readonly<{ onNavigate?: () => void }>) {
  const { data, error, isFetching, refetch } = useProjects()

  if (data?.length === 0) {
    return (
      <Text tone="muted" className="px-5 pt-2">
        Aún no tienes proyectos.
      </Text>
    )
  }

  if (data) {
    return (
      <ul>
        {data.map((project) => (
          <li key={project.id}>
            <NavItem to={`/projects/${project.id}`} onClick={onNavigate}>
              {project.projectName}
            </NavItem>
          </li>
        ))}
      </ul>
    )
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 px-5">
        <Text tone="muted">{errorMessage(error)}</Text>
        <Button onClick={() => void refetch()} loading={isFetching}>
          Reintentar
        </Button>
      </div>
    )
  }

  return (
    <output aria-label="Cargando proyectos" className="flex flex-col gap-5 px-5 py-2">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-28" />
    </output>
  )
}

export function ProjectNav({ onNavigate }: Readonly<{ onNavigate?: () => void }>) {
  return (
    <nav aria-label="Proyectos">
      <Text as="h2" size="sm" tone="muted" className="px-5 pb-2">
        Proyectos
      </Text>
      <NavItem to="/" onClick={onNavigate}>
        Todos los proyectos
      </NavItem>
      <NavContent onNavigate={onNavigate} />
    </nav>
  )
}
