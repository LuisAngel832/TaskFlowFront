import { EmptyState, TextLink } from '@/components/ui'

export function NotFound() {
  return (
    <EmptyState
      title="Esta página no existe"
      action={<TextLink to="/">Ir a mis proyectos</TextLink>}
    />
  )
}
