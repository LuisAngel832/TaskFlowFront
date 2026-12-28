import { LogOut, Trash2, type LucideIcon } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button, ConfirmBar } from '@/components/ui'
import { useConfirmation } from '@/hooks/useConfirmation'
import { errorMessage } from '@/lib/errors'
import { projectService } from '@/services/project.service'
import type { Project } from '@/services/types/project'
import { useAbandonProject } from '../queries'
import { SettingsSection } from './SettingsSection'

interface AbandonSectionProps {
  projectId: number
  title: string
  description: string
  question: string
  confirmLabel: string
  icon: LucideIcon
  abandon: () => Promise<unknown>
}

/** Acción que deja al usuario sin el proyecto: confirma y vuelve a la lista. */
function AbandonSection({
  projectId,
  title,
  description,
  question,
  confirmLabel,
  icon,
  abandon,
}: Readonly<AbandonSectionProps>) {
  const navigate = useNavigate()
  const { confirming, confirm, cancel } = useConfirmation<'abandon'>()
  const leave = useAbandonProject(projectId, abandon, () => navigate('/', { replace: true }))

  return (
    <SettingsSection title={title} description={description}>
      <div hidden={confirming !== null} className="flex">
        <Button
          variant="dangerGhost"
          icon={icon}
          className="-ml-3"
          onClick={() => {
            leave.reset()
            confirm('abandon')
          }}
        >
          {title}
        </Button>
      </div>
      {confirming && (
        <ConfirmBar
          message={leave.isError ? errorMessage(leave.error) : question}
          cancelLabel="Cancelar"
          confirmLabel={confirmLabel}
          loading={leave.isPending}
          onCancel={cancel}
          onConfirm={() => leave.mutate()}
        />
      )}
    </SettingsSection>
  )
}

export function DeleteSection({ project }: Readonly<{ project: Project }>) {
  return (
    <AbandonSection
      projectId={project.id}
      title="Eliminar proyecto"
      description="Se eliminará para todos sus miembros, junto con todas sus tareas."
      question={`¿Eliminar «${project.projectName}» y sus tareas? No se puede deshacer.`}
      confirmLabel="Eliminar"
      icon={Trash2}
      abandon={() => projectService.remove(project.id)}
    />
  )
}

export function LeaveSection({ project, userId }: Readonly<{ project: Project; userId: number }>) {
  return (
    <AbandonSection
      projectId={project.id}
      title="Salir del proyecto"
      description="Dejarás de ver sus tareas, y las que tengas quedarán sin asignar. Para volver, el propietario tendrá que agregarte."
      question={`¿Salir de «${project.projectName}»?`}
      confirmLabel="Salir"
      icon={LogOut}
      abandon={() => projectService.removeMember(project.id, userId)}
    />
  )
}
