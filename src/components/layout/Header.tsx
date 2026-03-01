import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as Popover from '@radix-ui/react-popover'
import { cn, formatRelativeTime } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { useNotificationStore, type Notification } from '@/stores/notificationStore'
import { useWalletStore } from '@/stores/walletStore'
import { Avatar, Button } from '@/components/ui'
import {
  Search,
  Bell,
  Menu,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  HelpCircle,
  Ticket,
  FileText,
  FolderKanban,
  Megaphone,
  Info,
  Check,
  X,
  CheckCheck,
  Wallet,
} from 'lucide-react'

export function Header() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { toggleCommandPalette, theme, setTheme, setMobileMenuOpen } = useUIStore()
  const { balance, fetchWallet } = useWalletStore()

  // Завантажити баланс при монтуванні для клієнтів
  useEffect(() => {
    if (user?.role === 'client') {
      fetchWallet()
    }
  }, [user?.role, fetchWallet])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-neutral-200 z-40">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Left: Logo + Mobile menu */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="hidden sm:block text-lg font-semibold text-neutral-900">
              Veltora
            </span>
          </Link>
        </div>

        {/* Center: Search */}
        <button
          onClick={toggleCommandPalette}
          className={cn(
            'hidden md:flex items-center gap-2 h-10 px-4 w-full max-w-md mx-8',
            'bg-neutral-100 rounded-lg text-sm text-neutral-500',
            'hover:bg-neutral-200 transition-colors'
          )}
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search or jump to...</span>
          <kbd className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-white rounded border border-neutral-200">
            <span className="text-xs">⌘</span>K
          </kbd>
        </button>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Search (mobile) */}
          <button
            onClick={toggleCommandPalette}
            className="md:hidden p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Wallet balance (client only) */}
          {user?.role === 'client' && (
            <Link
              to="/wallet"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
            >
              <Wallet className="h-4 w-4" />
              ${balance.toLocaleString()}
            </Link>
          )}

          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>

          {/* Notifications */}
          <NotificationBell />

          {/* User menu */}
          {user && <UserMenu user={user} onLogout={handleLogout} />}
        </div>
      </div>
    </header>
  )
}

export function NotificationBell() {
  const navigate = useNavigate()
  const { notifications, markAsRead, markAllAsRead, removeNotification, unreadCount } = useNotificationStore()
  const count = unreadCount()

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'ticket':
        return <Ticket className="h-4 w-4 text-brand-500" />
      case 'document':
        return <FileText className="h-4 w-4 text-info-500" />
      case 'project':
        return <FolderKanban className="h-4 w-4 text-success-500" />
      case 'announcement':
        return <Megaphone className="h-4 w-4 text-warning-500" />
      default:
        return <Info className="h-4 w-4 text-neutral-500" />
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id)
    if (notification.link) {
      navigate(notification.link)
    }
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          className="relative p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
          aria-label={`Notifications${count > 0 ? `, ${count} unread` : ''}`}
        >
          <Bell className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute top-1 right-1 h-4 w-4 flex items-center justify-center text-2xs font-medium bg-danger-500 text-white rounded-full animate-pulse">
              {count > 9 ? '9+' : count}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className="w-96 max-h-[500px] bg-white rounded-2xl shadow-2xl border border-neutral-200 z-50 animate-slide-down overflow-hidden"
          align="end"
          sideOffset={8}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-100 bg-gradient-to-r from-neutral-50 to-white">
            <div>
              <h3 className="font-semibold text-neutral-900">Notifications</h3>
              <p className="text-xs text-neutral-500">{count} unread</p>
            </div>
            {count > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-medium"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* Notifications list */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-neutral-400">
                <Bell className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No notifications</p>
              </div>
            ) : (
              notifications.slice(0, 10).map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    'relative flex items-start gap-3 p-4 border-b border-neutral-50 hover:bg-neutral-50 transition-colors cursor-pointer group',
                    !notification.read && 'bg-brand-50/50'
                  )}
                  onClick={() => handleNotificationClick(notification)}
                >
                  {!notification.read && (
                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-brand-500" />
                  )}
                  <div className="h-9 w-9 rounded-xl bg-neutral-100 flex items-center justify-center flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      'text-sm truncate',
                      notification.read ? 'text-neutral-600' : 'text-neutral-900 font-medium'
                    )}>
                      {notification.title}
                    </p>
                    <p className="text-xs text-neutral-500 truncate">{notification.message}</p>
                    <p className="text-xs text-neutral-400 mt-1">
                      {formatRelativeTime(notification.createdAt)}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeNotification(notification.id)
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-neutral-200 rounded transition-all"
                  >
                    <X className="h-3.5 w-3.5 text-neutral-400" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-neutral-100 bg-neutral-50">
              <Link
                to="/announcements"
                className="block text-center text-sm text-brand-600 hover:text-brand-700 font-medium"
              >
                View all notifications
              </Link>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export interface UserMenuProps {
  user: { firstName: string; lastName: string; email: string; avatar?: string }
  onLogout: () => void
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  const fullName = `${user.firstName} ${user.lastName}`

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-neutral-100 transition-colors"
          aria-label="User menu"
        >
          <Avatar src={user.avatar} name={fullName} size="sm" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="w-56 bg-white rounded-lg shadow-lg border border-neutral-200 py-1 z-50 animate-slide-down"
          align="end"
          sideOffset={8}
        >
          <div className="px-3 py-2 border-b border-neutral-100">
            <p className="text-sm font-medium text-neutral-900">{fullName}</p>
            <p className="text-xs text-neutral-500 truncate">{user.email}</p>
          </div>

          <div className="py-1">
            <DropdownMenu.Item asChild>
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 cursor-pointer outline-none"
              >
                <User className="h-4 w-4" />
                Profile settings
              </Link>
            </DropdownMenu.Item>

            <DropdownMenu.Item asChild>
              <Link
                to="/settings"
                className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 cursor-pointer outline-none"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </DropdownMenu.Item>

            <DropdownMenu.Item asChild>
              <Link
                to="/help"
                className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 cursor-pointer outline-none"
              >
                <HelpCircle className="h-4 w-4" />
                Help & support
              </Link>
            </DropdownMenu.Item>
          </div>

          <DropdownMenu.Separator className="h-px bg-neutral-100 my-1" />

          <DropdownMenu.Item
            onClick={onLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 cursor-pointer outline-none"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
