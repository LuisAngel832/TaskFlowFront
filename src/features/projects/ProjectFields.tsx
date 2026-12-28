import { useWatch, type UseFormReturn } from 'react-hook-form'
import { Field, Input, Text, Textarea } from '@/components/ui'
import { NAME_MAX, type ProjectFormValues } from './project-form'

interface ProjectFieldsProps {
  form: UseFormReturn<ProjectFormValues>
  descriptionRequired?: boolean
}

export function ProjectFields({ form, descriptionRequired }: Readonly<ProjectFieldsProps>) {
  const {
    control,
    register,
    formState: { errors },
  } = form
  const nameLength = useWatch({ control, name: 'projectName' }).length

  return (
    <>
      <Field
        label="Nombre"
        required
        error={errors.projectName?.message}
        hint={
          <Text as="span" mono>
            {nameLength}/{NAME_MAX}
          </Text>
        }
      >
        {(field) => <Input {...field} data-autofocus {...register('projectName')} />}
      </Field>
      <Field
        label="Descripción"
        required={descriptionRequired}
        error={errors.description?.message}
      >
        {(field) => <Textarea {...field} rows={5} {...register('description')} />}
      </Field>
      {errors.root && (
        <Text role="alert" tone="danger">
          {errors.root.message}
        </Text>
      )}
    </>
  )
}
