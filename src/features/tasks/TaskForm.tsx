import { zodResolver } from '@hookform/resolvers/zod'
import { Trash2 } from 'lucide-react'
import { useCallback } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import {
  Button,
  ConfirmBar,
  Field,
  Input,
  Select,
  Sheet,
  SheetBody,
  SheetFooter,
  Text,
  Textarea,
} from '@/components/ui'
import { useConfirmation } from '@/hooks/useConfirmation'
import { toDateInput } from '@/lib/dates'
import { errorMessage } from '@/lib/errors'
import { TASK_PRIORITIES, TASK_STATUSES, type Task } from '@/services/types/task'
import { statusLook } from './badges'
import { PRIORITY_LABELS, STATUS_LABELS } from './labels'
import { useCreateTask, useDeleteTask, useUpdateTask } from './queries'
import {
  createTaskSchema,
  editTaskSchema,
  TITLE_MAX,
  toCreateRequest,
  toFormErrors,
  toFormValues,
  toUpdateRequest,
  type TaskFormValues,
} from './task-form'

interface TaskFormProps {
  projectId: number
  /** Sin tarea, el formulario crea una nueva. */
  task?: Task
  /** El panel ya estaba abierto mientras cargaba la tarea. */
  instant?: boolean
  onClose: () => void
}

export function TaskForm({ projectId, task, instant, onClose }: Readonly<TaskFormProps>) {
  const { confirming, confirm, cancel } = useConfirmation<'discard' | 'delete'>()
  const createTask = useCreateTask(projectId)
  const updateTask = useUpdateTask(projectId, task?.id ?? 0)
  const deleteTask = useDeleteTask(projectId, task?.id ?? 0)

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, dirtyFields, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(task ? editTaskSchema : createTaskSchema),
    defaultValues: toFormValues(task),
  })
  const [title, status] = useWatch({ control, name: ['title', 'status'] })

  const requestClose = useCallback(() => {
    if (isSubmitting) return
    if (confirming) cancel()
    else if (isDirty) confirm('discard')
    else onClose()
  }, [cancel, confirm, confirming, isDirty, isSubmitting, onClose])

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (!task) await createTask.mutateAsync(toCreateRequest(values))
      else if (isDirty) await updateTask.mutateAsync(toUpdateRequest(values, dirtyFields))
      onClose()
    } catch (error) {
      toFormErrors(error).forEach(([field, message], index) =>
        setError(field, { message }, { shouldFocus: index === 0 }),
      )
    }
  })

  return (
    <Sheet
      title={task ? 'Editar tarea' : 'Nueva tarea'}
      reference={task && `#${task.id}`}
      instant={instant}
      onRequestClose={requestClose}
      onForcedClose={onClose}
    >
      <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <SheetBody>
          <Field
            label="Título"
            required
            error={errors.title?.message}
            hint={
              <Text as="span" mono>
                {title.length}/{TITLE_MAX}
              </Text>
            }
          >
            {(field) => <Input {...field} data-autofocus {...register('title')} />}
          </Field>

          <Field label="Descripción" error={errors.description?.message}>
            {(field) => <Textarea {...field} rows={5} {...register('description')} />}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            {task && (
              <Field label="Estado" error={errors.status?.message}>
                {(field) => (
                  <Select
                    {...field}
                    options={TASK_STATUSES}
                    labels={STATUS_LABELS}
                    {...statusLook(status)}
                    {...register('status')}
                  />
                )}
              </Field>
            )}
            <Field label="Prioridad" required error={errors.priority?.message}>
              {(field) => (
                <Select
                  {...field}
                  options={TASK_PRIORITIES}
                  labels={PRIORITY_LABELS}
                  {...register('priority')}
                />
              )}
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <Field label="Vence el" required error={errors.date?.message}>
              {(field) => (
                <Input
                  {...field}
                  type="date"
                  min={task ? undefined : toDateInput(new Date())}
                  {...register('date')}
                />
              )}
            </Field>
            <Field label="Hora" required error={errors.time?.message}>
              {(field) => <Input {...field} type="time" {...register('time')} />}
            </Field>
          </div>

          {!task && (
            <Field label="Asignar a" hint="Opcional" error={errors.assigneeEmail?.message}>
              {(field) => (
                <Input
                  {...field}
                  type="email"
                  autoComplete="off"
                  placeholder="Email de un miembro del proyecto"
                  {...register('assigneeEmail')}
                />
              )}
            </Field>
          )}

          {errors.root && (
            <Text role="alert" tone="danger">
              {errors.root.message}
            </Text>
          )}
        </SheetBody>

        <SheetFooter>
          <div hidden={confirming !== null} className="flex justify-end gap-2">
            {task && (
              <Button
                variant="dangerGhost"
                icon={Trash2}
                className="mr-auto -ml-3"
                disabled={isSubmitting}
                onClick={() => confirm('delete')}
              >
                Eliminar
              </Button>
            )}
            <Button onClick={requestClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={confirming !== null}
            >
              {task ? 'Guardar' : 'Crear tarea'}
            </Button>
          </div>

          {confirming === 'discard' && (
            <ConfirmBar
              message="¿Descartar los cambios?"
              cancelLabel="Seguir editando"
              confirmLabel="Descartar"
              onCancel={cancel}
              onConfirm={onClose}
            />
          )}

          {confirming === 'delete' && (
            <ConfirmBar
              message={
                deleteTask.isError
                  ? errorMessage(deleteTask.error)
                  : '¿Eliminar la tarea? No se puede deshacer.'
              }
              cancelLabel="Conservar"
              confirmLabel="Eliminar"
              loading={deleteTask.isPending}
              onCancel={cancel}
              onConfirm={() => deleteTask.mutate(undefined, { onSuccess: onClose })}
            />
          )}
        </SheetFooter>
      </form>
    </Sheet>
  )
}
