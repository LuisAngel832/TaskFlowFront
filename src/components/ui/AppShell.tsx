import { Menu } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { NavLink } from 'react-router'
import { IconButton } from './Button'
import { targetHeight } from './control'
import { Sheet } from './Sheet'

interface NavItemProps {
  to: string
  onClick?: () => void
  children: ReactNode
}

export function NavItem({ to, onClick, children }: Readonly<NavItemProps>) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={`flex ${targetHeight} mx-3 mb-0.5 items-center rounded-control px-2 text-muted -outline-offset-2 hover:bg-sunken hover:text-ink aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent`}
    >
      <span className="truncate">{children}</span>
    </NavLink>
  )
}

interface AppShellProps {
  brand: string
  /** Recibe `onNavigate` para cerrar el menú móvil al elegir un destino. */
  nav: (onNavigate?: () => void) => ReactNode
  user?: { name: string; email: string }
  /** Acción sobre la sesión, siempre visible bajo los datos del usuario. */
  userAction?: ReactNode
  children: ReactNode
}

/** Estructura de la aplicación: barra lateral en escritorio y menú desplegable en móvil. */
export function AppShell({ brand, nav, user, userAction, children }: Readonly<AppShellProps>) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const userSummary = user && (
    <div className="border-t border-line px-5 py-4">
      <p className="truncate font-medium">{user.name}</p>
      <p className="truncate text-sm text-muted">{user.email}</p>
      {userAction && <div className="-mx-3 mt-2 -mb-2 flex">{userAction}</div>}
    </div>
  )

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-10 bg-surface px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>

      <header className="flex items-center gap-2 border-b border-line bg-surface px-2 py-2 md:hidden">
        <IconButton
          icon={Menu}
          size="lg"
          label="Abrir menú"
          aria-haspopup="dialog"
          onClick={() => setMenuOpen(true)}
        />
        <span className="font-semibold">{brand}</span>
      </header>

      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface md:flex">
        <p className="border-b border-line px-5 py-4 text-lg font-semibold">{brand}</p>
        <div className="flex-1 overflow-y-auto py-4">{nav()}</div>
        {userSummary}
      </aside>

      {menuOpen && (
        <Sheet title={brand} side="left" onRequestClose={closeMenu}>
          <div className="flex-1 overflow-y-auto py-4">{nav(closeMenu)}</div>
          {userSummary}
        </Sheet>
      )}

      {/* Margen lateral común a cabeceras, paneles y avisos. */}
      <main id="main" tabIndex={-1} className="min-w-0 outline-none md:px-8">
        {children}
      </main>
    </div>
  )
}
