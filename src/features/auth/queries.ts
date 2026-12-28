import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { authService } from '@/services/auth.service'
import { getToken, startSession, subscribeToSession } from '@/services/session'
import type { AuthResponse, RegisterRequest } from '@/services/types/auth'

export const currentUserKey = ['current-user'] as const

export function useToken() {
  return useSyncExternalStore(subscribeToSession, getToken)
}

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserKey,
    queryFn: ({ signal }) => authService.me(signal),
    staleTime: Infinity,
  })
}

/** Guarda la sesión y evita pedir `/me` justo después: el login ya devuelve el usuario. */
function openSession(client: QueryClient, { token, ...user }: AuthResponse) {
  if (!token) return
  startSession(token)
  client.setQueryData<AuthResponse>(currentUserKey, { ...user, token: null })
}

export function useLogin() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: authService.login,
    onSuccess: (auth) => openSession(client, auth),
  })
}

/**
 * Crea la cuenta e inicia sesión, porque `/register` no devuelve token.
 * Si solo falla el segundo paso, la respuesta llega sin token: la cuenta ya existe.
 */
export function useRegister() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (body: RegisterRequest) => {
      const user = await authService.register(body)
      try {
        return await authService.login({ email: body.email, password: body.password })
      } catch {
        return user
      }
    },
    onSuccess: (auth) => openSession(client, auth),
  })
}
