import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button, Notice } from '@/components/ui'
import { toFieldErrors } from '@/lib/form-errors'
import type { Project } from '@/services/types/project'
import { editProjectSchema, type ProjectFormValues } from '../project-form'
import { ProjectFields } from '../ProjectFields'
import { useUpdateProject } from '../queries'
import { SettingsSection } from './SettingsSection'

export function DetailsSection({ project }: Readonly<{ project: Project }>) {
  const updateProject = useUpdateProject(project.id)
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(editProjectSchema),
    defaultValues: { projectName: project.projectName, description: project.description ?? '' },
  })
  const {
    handleSubmit,
    reset,
    setError,
    formState: { dirtyFields, isDirty, isSubmitting },
  } = form

  const onSubmit = handleSubmit(async (values) => {
    try {
      // Solo se envía lo que ha cambiado: la API conserva lo demás.
      const saved = await updateProject.mutateAsync({
        ...(dirtyFields.projectName && { projectName: values.projectName }),
        ...(dirtyFields.description && { description: values.description }),
      })
      reset({ projectName: saved.name, description: saved.description ?? '' })
    } catch (error) {
      toFieldErrors(error, ['projectName', 'description']).forEach(([field, message], index) =>
        setError(field, { message }, { shouldFocus: index === 0 }),
      )
    }
  })

  return (
    <SettingsSection title="Datos del proyecto">
      <form onSubmit={onSubmit} noValidate className="flex max-w-xl flex-col gap-5">
        <ProjectFields form={form} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary" loading={isSubmitting} disabled={!isDirty}>
            Guardar
          </Button>
          {updateProject.isSuccess && !isDirty && (
            <Notice tone="success">Cambios guardados.</Notice>
          )}
        </div>
      </form>
    </SettingsSection>
  )
}
