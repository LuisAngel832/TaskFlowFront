import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { currentUserKey } from '@/features/auth/queries'
import { endSession, subscribeToSession } from '@/services/session'
import { ApiError } from '@/services/types/error'

function isUnauthorized(error: unknown) {
  return error instanceof ApiError && error.status === 401
}

/** Un 401 en cualquier petición obliga a volver a validar la sesión. */
function onError(error: unknown) {
  if (isUnauthorized(error)) {
    void queryClient.invalidateQueries({ queryKey: currentUserKey })
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.queryKey[0] !== currentUserKey[0]) onError(error)
      else if (isUnauthorized(error)) endSession('expired')
    },
  }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Solo se reintenta lo que puede arreglarse solo: red y errores 5xx.
      retry: (failures, error) => {
        const status = error instanceof ApiError ? error.status : null
        return failures < 1 && (status === null || status >= 500)
      },
    },
  },
})

/** Los datos de una sesión nunca pasan a la siguiente. */
subscribeToSession(() => queryClient.getQueryCache().clear())
