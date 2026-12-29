import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useLocation, useSearchParams } from 'react-router'
import { Button, Field, Input, Notice } from '@/components/ui'
import { getSessionEnd } from '@/services/session'
import { loginSchema, toAuthErrors, type LoginFormValues } from './auth-form'
import { AuthLayout } from './AuthLayout'
import { readNext, withNext } from './next-path'
import { useLogin } from './queries'

const ACCOUNT_CREATED = {
  tone: 'success',
  text: 'Tu cuenta está creada. Inicia sesión para entrar.',
} as const
const SESSION_EXPIRED = {
  tone: 'info',
  text: 'Tu sesión ha caducado. Vuelve a entrar para continuar.',
} as const

/** Estado de navegación que deja el registro cuando crea la cuenta pero no puede entrar. */
export interface LoginLocationState {
  accountCreated: true
}

export function LoginPage() {
  const [params] = useSearchParams()
  const state = useLocation().state as LoginLocationState | null
  const login = useLogin()
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values)
    } catch (error) {
      const found = toAuthErrors(error, ['email', 'password'])
      for (const [field, message] of found) setError(field, { message })
      const first = found[0]?.[0]
      setFocus(first === 'email' ? 'email' : 'password', { shouldSelect: true })
    }
  })

  const notice = state?.accountCreated
    ? ACCOUNT_CREATED
    : getSessionEnd() === 'expired' && SESSION_EXPIRED

  return (
    <AuthLayout
      title="Iniciar sesión"
      notice={notice}
      alternative={{
        question: '¿No tienes cuenta?',
        label: 'Crear cuenta',
        to: withNext('/register', readNext(params)),
      }}
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <Field label="Correo electrónico" required error={errors.email?.message}>
          {(field) => (
            <Input {...field} type="email" autoComplete="username" {...register('email')} />
          )}
        </Field>
        <Field label="Contraseña" required error={errors.password?.message}>
          {(field) => (
            <Input
              {...field}
              type="password"
              autoComplete="current-password"
              {...register('password')}
            />
          )}
        </Field>
        {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
        <Button type="submit" variant="primary" loading={isSubmitting}>
          Entrar
        </Button>
      </form>
    </AuthLayout>
  )
}
