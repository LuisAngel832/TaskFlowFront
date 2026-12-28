import { z } from 'zod'
import { toFieldErrors, type FieldError } from '@/lib/form-errors'
import { ApiError } from '@/services/types/error'
import type { RegisterRequest } from '@/services/types/auth'

export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72

/** Los mensajes coinciden con los de la API para que el usuario vea siempre el mismo texto. */
const EMAIL_EMPTY = 'El correo electrónico no puede estar vacío'
const EMAIL_INVALID = 'Debe ser un correo electrónico válido'
const PASSWORD_EMPTY = 'La contraseña no puede estar vacía'
const PASSWORD_LENGTH = 'La contraseña debe tener entre 8 y 72 caracteres'

/** Al entrar no se exige formato ni longitud: la cuenta ya existe y decide la API. */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, EMAIL_EMPTY)
    .regex(/^[^\s@]+@\S+$/, { message: EMAIL_INVALID, abort: true }),
  password: z.string().refine((value) => value.trim() !== '', PASSWORD_EMPTY),
})

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'El nombre de usuario no puede estar vacío')
      .max(50, 'El nombre de usuario no puede superar los 50 caracteres'),
    email: z
      .string()
      .trim()
      .min(1, EMAIL_EMPTY)
      // La columna de la base admite 100; sin este límite la API respondería con un 500.
      .max(100, 'El correo electrónico no puede superar los 100 caracteres')
      .pipe(z.email(EMAIL_INVALID)),
    password: z
      .string()
      .refine((value) => value.trim() !== '', { message: PASSWORD_EMPTY, abort: true })
      .min(PASSWORD_MIN, PASSWORD_LENGTH)
      // BCrypt cuenta bytes: una tilde o un emoji ocupan más de uno.
      .refine((value) => new TextEncoder().encode(value).length <= PASSWORD_MAX, PASSWORD_LENGTH),
    /** Solo existe en el formulario: la API no permite recuperar una contraseña mal escrita. */
    repeatPassword: z.string(),
  })
  .refine(({ password, repeatPassword }) => password === repeatPassword, {
    path: ['repeatPassword'],
    message: 'Las contraseñas no coinciden',
    when: ({ value }) => {
      const { password, repeatPassword } = value as Record<string, unknown>
      return typeof password === 'string' && typeof repeatPassword === 'string'
    },
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>

export function toRegisterRequest(values: RegisterFormValues): RegisterRequest {
  return { name: values.name, email: values.email, password: values.password }
}

type AuthField = 'name' | 'email' | 'password'

export function toAuthErrors<F extends AuthField>(
  error: unknown,
  fields: readonly F[],
): FieldError<F>[] {
  const email = fields.find((field) => field === 'email')
  // 409: el correo ya está en uso.
  if (email && error instanceof ApiError && error.status === 409) return [[email, error.message]]
  return toFieldErrors(error, fields)
}
