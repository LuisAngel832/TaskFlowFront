import { Navigate, Outlet, useSearchParams } from 'react-router'
import { readNext } from '@/features/auth/next-path'
import { useToken } from '@/features/auth/queries'

/** Acceso y registro: con la sesión abierta, lleva a la página que se quería ver. */
export function GuestGate() {
  const token = useToken()
  const [params] = useSearchParams()
  return token ? <Navigate to={readNext(params)} replace /> : <Outlet />
}
