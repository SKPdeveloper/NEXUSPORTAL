import { NavLink } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { X } from 'lucide-react'
import {
  LayoutDashboard,
  Ticket,
  FolderOpen,
  FolderKanban,
  BookOpen,
  Megaphone,
  Users,
  BarChart3,
  Settings,
  Shield,
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['client', 'manager', 'admin'] },
  { label: 'Tickets', href: '/tickets', icon: Ticket, roles: ['client', 'manager', 'admin'] },
  { label: 'Documents', href: '/documents', icon: FolderOpen, roles: ['client', 'manager', 'admin'] },
  { label: 'Projects', href: '/projects', icon: FolderKanban, roles: ['client', 'manager', 'admin'] },
  { label: 'Knowledge Base', href: '/kb', icon: BookOpen, roles: ['client', 'manager', 'admin'] },
  { label: 'Announcements', href: '/announcements', icon: Megaphone, roles: ['client', 'manager', 'admin'] },
  { label: 'Clients', href: '/clients', icon: Users, roles: ['manager', 'admin'] },
  { label: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['manager', 'admin'] },
  { label: 'Settings', href: '/settings', icon: Settings, roles: ['client', 'manager', 'admin'] },
  { label: 'Admin', href: '/admin', icon: Shield, roles: ['admin'] },
]

export function MobileMenu() {
  const { user } = useAuthStore()
  const { mobileMenuOpen, setMobileMenuOpen } = useUIStore()

  const filteredItems = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  )

  return (
    <Dialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 lg:hidden" />
        <Dialog.Content className="fixed left-0 top-0 h-full w-64 bg-white z-50 lg:hidden animate-slide-in-left">
          <div className="flex items-center justify-between p-4 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <span className="text-lg font-semibold text-neutral-900">
                Veltora
              </span>
            </div>
            <Dialog.Close asChild>
              <button
                className="p-2 -mr-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <nav className="p-4">
            <ul className="space-y-1">
              {filteredItems.map((item) => (
                <li key={item.href}>
                  <NavLink
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                        'hover:bg-neutral-100',
                        isActive
                          ? 'bg-brand-50 text-brand-600'
                          : 'text-neutral-600 hover:text-neutral-900'
                      )
                    }
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>

      <style>{`
        @keyframes slideInLeft {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-left {
          animation: slideInLeft 0.2s ease-out;
        }
      `}</style>
    </Dialog.Root>
  )
}
