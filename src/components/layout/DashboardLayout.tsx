import { Outlet } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/uiStore'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { MobileMenu } from './MobileMenu'
import { CommandPalette } from './CommandPalette'

interface DashboardLayoutProps {
  children?: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { sidebarCollapsed } = useUIStore()

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      <Sidebar />
      <MobileMenu />
      <CommandPalette />

      <main
        className={cn(
          'pt-16 min-h-screen transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
        )}
      >
        <div className="p-6 lg:p-8">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  )
}
