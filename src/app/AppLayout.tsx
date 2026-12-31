import { LogOut } from 'lucide-react'
import { Outlet } from 'react-router'
import { AppShell, Button } from '@/components/ui'
import { useCurrentUser } from '@/features/auth/queries'
import { ProjectNav } from '@/features/projects/ProjectNav'
import { useProjectPrefetch } from '@/features/projects/queries'
import { ThemeSelect } from '@/features/theme/ThemeSelect'
import { endSession } from '@/services/session'

const renderNav = (onNavigate?: () => void) => <ProjectNav onNavigate={onNavigate} />

export function AppLayout() {
  const { data: user } = useCurrentUser()
  useProjectPrefetch()
  return (
    <AppShell
      brand="TaskFlow"
      nav={renderNav}
      user={user && { name: user.username, email: user.email }}
      userAction={
        <div className="flex flex-1 items-center justify-between">
          <Button variant="ghost" icon={LogOut} onClick={() => endSession('signed-out')}>
            Cerrar sesión
          </Button>
          <ThemeSelect />
        </div>
      }
    >
      <Outlet />
    </AppShell>
  )
}
