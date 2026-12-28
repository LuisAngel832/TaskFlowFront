import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Button, Field, Input, Sheet, SheetBody, SheetFooter, Text } from '@/components/ui'
import { errorMessage } from '@/lib/errors'
import { useAddMember } from '../queries'
import { addMemberSchema } from './members'

interface AddMemberSheetProps {
  projectId: number
  onClose: () => void
}

export function AddMemberSheet({ projectId, onClose }: Readonly<AddMemberSheetProps>) {
  const addMember = useAddMember(projectId)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof addMemberSchema>>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await addMember.mutateAsync(email)
      onClose()
    } catch (error) {
      // La API lo devuelve como error general, pero siempre se refiere a este correo.
      setError('email', { message: errorMessage(error) }, { shouldFocus: true })
    }
  })
  const requestClose = () => {
    if (!isSubmitting) onClose()
  }

  return (
    <Sheet title="Agregar miembro" onRequestClose={requestClose} onForcedClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <SheetBody>
          <Field label="Correo electrónico" required error={errors.email?.message}>
            {(field) => (
              <Input
                {...field}
                type="email"
                autoComplete="off"
                data-autofocus
                {...register('email')}
              />
            )}
          </Field>
          <Text tone="muted">
            Debe tener ya una cuenta en TaskFlow. Podrá ver las tareas del proyecto y cambiar su
            estado.
          </Text>
        </SheetBody>
        <SheetFooter>
          <div className="flex justify-end gap-2">
            <Button onClick={requestClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Agregar
            </Button>
          </div>
        </SheetFooter>
      </form>
    </Sheet>
  )
}
