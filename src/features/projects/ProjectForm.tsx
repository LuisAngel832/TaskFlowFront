import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { Button, ConfirmBar, Sheet, SheetBody, SheetFooter } from '@/components/ui'
import { useConfirmation } from '@/hooks/useConfirmation'
import { toFieldErrors } from '@/lib/form-errors'
import type { Project } from '@/services/types/project'
import { projectSchema, type ProjectFormValues } from './project-form'
import { ProjectFields } from './ProjectFields'
import { useCreateProject } from './queries'

interface ProjectFormProps {
  onCreated: (project: Project) => void
  onClose: () => void
}

export function ProjectForm({ onCreated, onClose }: Readonly<ProjectFormProps>) {
  const { confirming, confirm, cancel } = useConfirmation<'discard'>()
  const createProject = useCreateProject()
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { projectName: '', description: '' },
  })
  const {
    handleSubmit,
    setError,
    formState: { isDirty, isSubmitting },
  } = form

  const requestClose = useCallback(() => {
    if (isSubmitting) return
    if (confirming) cancel()
    else if (isDirty) confirm('discard')
    else onClose()
  }, [cancel, confirm, confirming, isDirty, isSubmitting, onClose])

  const onSubmit = handleSubmit(async (values) => {
    try {
      onCreated(await createProject.mutateAsync(values))
    } catch (error) {
      toFieldErrors(error, ['projectName', 'description']).forEach(([field, message], index) =>
        setError(field, { message }, { shouldFocus: index === 0 }),
      )
    }
  })

  return (
    <Sheet title="Nuevo proyecto" onRequestClose={requestClose} onForcedClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <SheetBody>
          <ProjectFields form={form} descriptionRequired />
        </SheetBody>

        <SheetFooter>
          <div hidden={confirming !== null} className="flex justify-end gap-2">
            <Button onClick={requestClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={confirming !== null}
            >
              Crear proyecto
            </Button>
          </div>
          {confirming && (
            <ConfirmBar
              message="¿Descartar los cambios?"
              cancelLabel="Seguir editando"
              confirmLabel="Descartar"
              onCancel={cancel}
              onConfirm={onClose}
            />
          )}
        </SheetFooter>
      </form>
    </Sheet>
  )
}
