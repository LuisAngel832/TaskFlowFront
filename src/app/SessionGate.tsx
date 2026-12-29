import { Navigate, Outlet, useLocation } from 'react-router'
import { AppShell, ErrorState, PageHeaderSkeleton, Panel, Skeleton } from '@/components/ui'
import { withNext } from '@/features/auth/next-path'
import { useCurrentUser, useToken } from '@/features/auth/queries'
import { getSessionEnd } from '@/services/session'
import { ApiError } from '@/services/types/error'

/** Sin sesión lleva al acceso y recuerda la página, salvo que el usuario la haya cerrado. */
export function SessionGate() {
  const token = useToken()
  const { pathname, search } = useLocation()

  if (!token) {
    const next = getSessionEnd() === 'signed-out' ? '/' : `${pathname}${search}`
    return <Navigate to={withNext('/login', next)} replace />
  }
  // Otro token puede ser otro usuario: se empieza de cero.
  return <Session key={token} />
}

const renderNavSkeleton = () => (
  <div className="flex flex-col gap-5 px-5 py-2">
    <Skeleton className="h-4 w-36" />
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-4 w-28" />
  </div>
)

function Session() {
  const { data, error, isFetching, refetch } = useCurrentUser()

  if (data) return <Outlet />

  // Un 401 cierra la sesión en query-client.ts y SessionGate redirige.
  if (error && !(error instanceof ApiError && error.status === 401)) {
    return (
      <main className="mx-auto py-8 md:max-w-xl md:py-20">
        <Panel label="TaskFlow">
          <ErrorState
            title="No se pudo abrir TaskFlow"
            error={error}
            onRetry={() => void refetch()}
            retrying={isFetching}
          />
        </Panel>
      </main>
    )
  }

  // La misma estructura que tendrá la aplicación, para que nada salte al abrirse.
  return (
    <AppShell brand="TaskFlow" nav={renderNavSkeleton}>
      <PageHeaderSkeleton label="Comprobando la sesión" />
    </AppShell>
  )
}
