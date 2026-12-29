import { DataList, Text, type DataListColumn } from '@/components/ui'
import type { Project } from '@/services/types/project'

const projectColumns = (userEmail: string | undefined): DataListColumn<Project>[] => [
  {
    header: 'Propietario',
    width: '14rem',
    cell: ({ ownerEmail }) => (
      <Text as="span" title={ownerEmail} className="min-w-0 truncate pb-2 @4xl:pb-0">
        {/* Con columnas ya lo dice la cabecera. */}
        <Text as="span" tone="muted" className="@4xl:sr-only">
          Propietario:{' '}
        </Text>
        {ownerEmail === userEmail ? 'Tú' : ownerEmail}
      </Text>
    ),
  },
  {
    // Solo cuando hay columnas: en filas apiladas se lee al abrir el proyecto.
    header: 'Descripción',
    width: 'minmax(0,1.5fr)',
    cell: ({ description }) => (
      <Text as="span" tone="muted" className="hidden truncate @4xl:block">
        {description}
      </Text>
    ),
  },
]

interface ProjectListProps {
  /** Sin datos todavía, muestra el esqueleto. */
  projects: Project[] | undefined
  userEmail: string | undefined
}

export function ProjectList({ projects, userEmail }: Readonly<ProjectListProps>) {
  return (
    <DataList
      items={projects}
      loadingLabel="Cargando proyectos"
      title={{
        header: 'Proyecto',
        text: ({ projectName }) => projectName,
        href: ({ id }) => `/projects/${id}`,
      }}
      columns={projectColumns(userEmail)}
    />
  )
}
