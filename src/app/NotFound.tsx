import { EmptyState, Panel, TextLink } from '@/components/ui'

export function NotFound() {
  return (
    <div className="pt-6 md:pt-8">
      <Panel label="Página no encontrada">
        <EmptyState
          title="Esta página no existe"
          action={<TextLink to="/">Ir a mis proyectos</TextLink>}
        >
          Puede que el enlace esté incompleto o sea incorrecto.
        </EmptyState>
      </Panel>
    </div>
  )
}
