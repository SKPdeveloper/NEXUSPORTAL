import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { useRegistrationStore } from '@/stores/registrationStore'
import { useReviewStore } from '@/stores/reviewStore'
import { useOrderStore } from '@/stores/orderStore'
import {
  LayoutDashboard,
  Ticket,
  FolderOpen,
  FolderKanban,
  BookOpen,
  Megaphone,
  Users,
  UserPlus,
  BarChart3,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingBag,
  Package,
  Wallet,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  roles: string[]
  badge?: number
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Wallet',
    href: '/wallet',
    icon: Wallet,
    roles: ['client'],
  },
  {
    label: 'Catalog',
    href: '/catalog',
    icon: ShoppingBag,
    roles: ['client'],
  },
  {
    label: 'My Orders',
    href: '/orders',
    icon: Package,
    roles: ['client'],
  },
  {
    label: 'Order Management',
    href: '/orders',
    icon: Package,
    roles: ['manager', 'admin'],
  },
  {
    label: 'Tickets',
    href: '/tickets',
    icon: Ticket,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Documents',
    href: '/documents',
    icon: FolderOpen,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Projects',
    href: '/projects',
    icon: FolderKanban,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Knowledge Base',
    href: '/kb',
    icon: BookOpen,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Announcements',
    href: '/announcements',
    icon: Megaphone,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Reviews',
    href: '/reviews',
    icon: Star,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Clients',
    href: '/clients',
    icon: Users,
    roles: ['manager', 'admin'],
  },
  {
    label: 'Access Requests',
    href: '/access-requests',
    icon: UserPlus,
    roles: ['manager', 'admin'],
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    roles: ['manager', 'admin'],
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: Settings,
    roles: ['client', 'manager', 'admin'],
  },
  {
    label: 'Admin',
    href: '/admin',
    icon: Shield,
    roles: ['admin'],
  },
]

export function Sidebar() {
  const { user } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore()
  const { getPendingCount: getPendingRegistrations } = useRegistrationStore()
  const { getPendingCount: getPendingReviews } = useReviewStore()
  const { getPendingCount: getPendingOrders } = useOrderStore()
  const location = useLocation()

  const pendingRegistrations = getPendingRegistrations()
  const pendingReviews = getPendingReviews()
  const pendingOrders = getPendingOrders()
  const isManager = user?.role === 'manager' || user?.role === 'admin'

  // Add badges for managers
  const filteredItems = navItems
    .filter((item) => user && item.roles.includes(user.role))
    .map((item) => ({
      ...item,
      badge:
        item.href === '/access-requests' && isManager ? pendingRegistrations :
        item.href === '/reviews' && isManager ? pendingReviews :
        item.href === '/orders' && isManager ? pendingOrders :
        item.badge,
    }))

  return (
    <aside
      className={cn(
        'hidden lg:block fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white/95 backdrop-blur-sm border-r border-neutral-200/80 z-30',
        'transition-all duration-300 ease-in-out',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      <nav className="flex flex-col h-full p-3">
        <ul className="flex-1 space-y-1">
          {filteredItems.map((item) => (
            <li key={item.href}>
              <NavLink
                to={item.href}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                    'hover:bg-neutral-100',
                    isActive
                      ? 'bg-gradient-to-r from-brand-50 to-brand-100/50 text-brand-600 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  )
                }
                title={sidebarCollapsed ? item.label : undefined}
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-brand-500 to-brand-600 rounded-r-full" />
                    )}
                    <item.icon className={cn(
                      'h-5 w-5 flex-shrink-0 transition-transform duration-200',
                      'group-hover:scale-110'
                    )} />
                    {!sidebarCollapsed && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-brand-100 text-brand-700 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-neutral-500',
            'hover:bg-neutral-100 hover:text-neutral-700 transition-all duration-200',
            'hover:scale-[1.02]'
          )}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </nav>
    </aside>
  )
}
