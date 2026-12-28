const PARAM = 'next'
const BASE = 'https://app.invalid'

/** Destino tras entrar. Solo se aceptan rutas de la propia aplicación. */
export function readNext(params: URLSearchParams): string {
  const next = params.get(PARAM)
  if (!next || !URL.canParse(next, BASE)) return '/'
  const { origin, pathname, search } = new URL(next, BASE)
  return origin === BASE && !pathname.startsWith('//') ? `${pathname}${search}` : '/'
}

/** Añade a `/login` o `/register` la ruta a la que volver. */
export function withNext(path: '/login' | '/register', next: string): string {
  return next === '/' ? path : `${path}?${new URLSearchParams({ [PARAM]: next })}`
}
