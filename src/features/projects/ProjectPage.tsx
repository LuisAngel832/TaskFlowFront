import { Plus } from 'lucide-react'
import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import {
  Button,
  PageHeader,
  PageHeaderSkeleton,
  TextLink,
} from '@/components/ui'
import { TaskSheet } from '@/features/tasks/TaskSheet'
import { TasksSection } from '@/features/tasks/TasksSection'
import { ProjectBoundary, type ProjectContext } from './ProjectBoundary'

function ProjectView({ projectId, project, isOwner }: Readonly<ProjectContext>) {
  const [params, setParams] = useSearchParams()
  const openTask = params.get('task')

  const setOpenTask = useCallback(
    (task: string | null) => {
      setParams((current) => {
        const next = new URLSearchParams(current)
        if (task) next.set('task', task)
        else next.delete('task')
        return next
      })
    },
    [setParams],
  )
  const createTask = useCallback(() => setOpenTask('new'), [setOpenTask])
  const closeTask = useCallback(() => setOpenTask(null), [setOpenTask])

  return (
    <>
      <title>{project ? `${project.projectName} · TaskFlow` : 'TaskFlow'}</title>

      {project ? (
        <PageHeader
          title={project.projectName}
          description={project.description}
          meta={{ label: 'Propietario', value: project.ownerEmail }}
          action={
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-5">
              <TextLink to={`/projects/${projectId}/settings`}>Ajustes</TextLink>
              {isOwner && (
                <Button variant="primary" icon={Plus} onClick={createTask}>
                  Nueva tarea
                </Button>
              )}
            </div>
          }
        />
      ) : (
        <PageHeaderSkeleton label="Cargando proyecto" />
      )}

      <TasksSection
        projectId={projectId}
        isOwner={isOwner}
        onOpen={setOpenTask}
        onCreate={createTask}
      />

      {project && openTask && (
        <TaskSheet
          key={openTask}
          projectId={projectId}
          taskParam={openTask}
          isOwner={isOwner}
          onClose={closeTask}
        />
      )}
    </>
  )
}

export function ProjectPage() {
  return <ProjectBoundary>{(context) => <ProjectView {...context} />}</ProjectBoundary>
}
