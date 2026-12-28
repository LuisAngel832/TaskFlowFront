import { Plus } from 'lucide-react'
import { useCallback, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import {
  Button,
  EmptyState,
  ErrorState,
  FilterBar,
  FilterSelect,
  FilterTabs,
  PageHeader,
  Panel,
} from '@/components/ui'
import { useCurrentUser } from '@/features/auth/queries'
import {
  applyFilters,
  DEFAULT_FILTERS,
  PROJECT_ROLES,
  PROJECT_SORTS,
  readFilters,
  type ProjectFilters,
} from './filters'
import { ProjectForm } from './ProjectForm'
import { ProjectList } from './ProjectList'
import { useProjects } from './queries'

const ROLE_LABELS = { ALL: 'Todos', OWNED: 'Propios', SHARED: 'Compartidos' }
const SORT_LABELS = { recent: 'Más recientes', name: 'Nombre' }

export function ProjectsPage() {
  const { data: user } = useCurrentUser()
  const { data: projects, error, isFetching, refetch } = useProjects()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => readFilters(params), [params])
  const view = useMemo(
    () => projects && applyFilters(projects, filters, user?.email),
    [projects, filters, user?.email],
  )
  const creating = params.get('project') === 'new'

  const setFilter = (key: keyof ProjectFilters, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === DEFAULT_FILTERS[key]) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )

  const setCreating = useCallback(
    (open: boolean) =>
      setParams((current) => {
        const next = new URLSearchParams(current)
        if (open) next.set('project', 'new')
        else next.delete('project')
        return next
      }),
    [setParams],
  )
  const openForm = () => setCreating(true)
  const closeForm = useCallback(() => setCreating(false), [setCreating])

  const content = () => {
    if (!view && error) {
      return (
        <ErrorState
          title="No se pudieron cargar tus proyectos"
          error={error}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      )
    }
    if (projects?.length === 0) {
      return (
        <EmptyState
          title="Aún no tienes proyectos"
          action={
            <Button variant="primary" onClick={openForm}>
              Crear el primer proyecto
            </Button>
          }
        >
          Aquí aparecerán los que crees y aquellos a los que te agreguen.
        </EmptyState>
      )
    }
    if (view?.visible.length === 0) {
      return (
        <EmptyState
          title={
            filters.role === 'OWNED'
              ? 'No eres propietario de ningún proyecto'
              : 'Nadie ha compartido un proyecto contigo'
          }
          action={<Button onClick={() => setFilter('role', 'ALL')}>Ver todos</Button>}
        />
      )
    }
    return <ProjectList projects={view?.visible} userEmail={user?.email} />
  }

  return (
    <>
      <title>Proyectos · TaskFlow</title>
      <PageHeader
        title="Proyectos"
        action={
          <Button variant="primary" icon={Plus} onClick={openForm}>
            Nuevo proyecto
          </Button>
        }
      />
      <Panel label="Lista de proyectos">
        {projects?.length !== 0 && (
          <FilterBar
            tabs={
              <FilterTabs
                label="Filtrar por propietario"
                options={PROJECT_ROLES}
                labels={ROLE_LABELS}
                counts={view?.counts}
                value={filters.role}
                onChange={(role) => setFilter('role', role)}
              />
            }
          >
            <FilterSelect
              label="Orden"
              className="@md:w-40"
              options={PROJECT_SORTS}
              labels={SORT_LABELS}
              value={filters.sort}
              onChange={(event) => setFilter('sort', event.target.value)}
            />
          </FilterBar>
        )}
        {content()}
      </Panel>
      {creating && (
        <ProjectForm
          onClose={closeForm}
          onCreated={({ id }) => void navigate(`/projects/${id}`, { replace: true })}
        />
      )}
    </>
  )
}
