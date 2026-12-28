import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { Button, Field, Input, Text } from '@/components/ui'
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  registerSchema,
  toAuthErrors,
  toRegisterRequest,
  type RegisterFormValues,
} from './auth-form'
import { AuthLayout } from './AuthLayout'
import type { LoginLocationState } from './LoginPage'
import { readNext, withNext } from './next-path'
import { useRegister } from './queries'

export function RegisterPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const loginPath = withNext('/login', readNext(params))
  const createAccount = useRegister()
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', repeatPassword: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { token } = await createAccount.mutateAsync(toRegisterRequest(values))
      if (!token) {
        const state: LoginLocationState = { accountCreated: true }
        await navigate(loginPath, { state })
      }
    } catch (error) {
      const found = toAuthErrors(error, ['name', 'email', 'password'])
      for (const [field, message] of found) setError(field, { message })
      const first = found[0]?.[0]
      if (first && first !== 'root') setFocus(first)
    }
  })

  return (
    <AuthLayout
      title="Crear cuenta"
      alternative={{ question: '¿Ya tienes cuenta?', label: 'Iniciar sesión', to: loginPath }}
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <Field label="Nombre" required error={errors.name?.message}>
          {(field) => <Input {...field} autoComplete="name" {...register('name')} />}
        </Field>
        <Field label="Correo electrónico" required error={errors.email?.message}>
          {(field) => (
            <Input {...field} type="email" autoComplete="username" {...register('email')} />
          )}
        </Field>
        <Field
          label="Contraseña"
          required
          hint={`De ${PASSWORD_MIN} a ${PASSWORD_MAX} caracteres`}
          error={errors.password?.message}
        >
          {(field) => (
            <Input
              {...field}
              type="password"
              autoComplete="new-password"
              {...register('password', { deps: 'repeatPassword' })}
            />
          )}
        </Field>
        <Field label="Repite la contraseña" required error={errors.repeatPassword?.message}>
          {(field) => (
            <Input
              {...field}
              type="password"
              autoComplete="new-password"
              {...register('repeatPassword')}
            />
          )}
        </Field>
        {errors.root && (
          <Text role="alert" tone="danger">
            {errors.root.message}
          </Text>
        )}
        <Button type="submit" variant="primary" loading={isSubmitting}>
          Crear cuenta
        </Button>
      </form>
    </AuthLayout>
  )
}
