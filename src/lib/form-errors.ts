import { ApiError } from '@/services/types/error'
import { errorMessage } from './errors'

export type FieldError<F extends string> = [field: F | 'root', message: string]

/** Convierte un fallo de la API en mensajes por campo; `root` es el general del formulario. */
export function toFieldErrors<F extends string>(
  error: unknown,
  fields: readonly F[],
): FieldError<F>[] {
  if (error instanceof ApiError && error.detail.kind === 'validation') {
    return Object.entries(error.detail.fieldErrors).map(([name, message]) => [
      fields.find((field) => field === name) ?? 'root',
      message,
    ])
  }
  return [['root', errorMessage(error)]]
}
