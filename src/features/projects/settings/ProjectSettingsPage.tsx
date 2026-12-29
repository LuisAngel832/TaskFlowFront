import { PageHeader, PageHeaderSkeleton, TextLink } from '@/components/ui'
import { useCurrentUser } from '@/features/auth/queries'
import { ProjectBoundary, type ProjectContext } from '../ProjectBoundary'
import { DeleteSection, LeaveSection } from './AbandonSection'
import { DetailsSection } from './DetailsSection'
import { MembersSection } from './MembersSection'

function ProjectSettings({ project, isOwner }: Readonly<ProjectContext>) {
  const { data: user } = useCurrentUser()

  if (!project) return <PageHeaderSkeleton label="Cargando ajustes" />

  return (
    <>
      <title>{`Ajustes de ${project.projectName} · TaskFlow`}</title>
      <PageHeader
        title="Ajustes"
        meta={{ label: 'Proyecto', value: project.projectName }}
        action={<TextLink to={`/projects/${project.id}`}>Volver al proyecto</TextLink>}
      />
      <div className="flex flex-col gap-6 pb-6 md:gap-0 md:pb-0">
        {isOwner && <DetailsSection project={project} />}
        <MembersSection project={project} isOwner={isOwner} />
        {isOwner ? (
          <DeleteSection project={project} />
        ) : (
          user && <LeaveSection project={project} userId={user.id} />
        )}
      </div>
    </>
  )
}

export function ProjectSettingsPage() {
  return <ProjectBoundary>{(context) => <ProjectSettings {...context} />}</ProjectBoundary>
}
