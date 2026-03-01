import { useState, useEffect } from 'react'
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { useWalletStore } from '@/stores/walletStore'
import { NotificationBell, UserMenu } from './Header'
import { Moon, Sun, Menu, X, Wallet } from 'lucide-react'

interface PublicLayoutProps {
  children?: React.ReactNode
}

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        {children || <Outlet />}
      </main>
      <PublicFooter />
    </div>
  )
}

function PublicHeader() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated, logout } = useAuthStore()
  const { theme, setTheme } = useUIStore()
  const { balance, fetchWallet } = useWalletStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Завантажити баланс для авторизованих клієнтів
  useEffect(() => {
    if (isAuthenticated && user?.role === 'client') {
      fetchWallet()
    }
  }, [isAuthenticated, user?.role, fetchWallet])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
    setMobileMenuOpen(false)
  }

  const navLinks = [
    { to: '/about', label: 'About' },
    { to: '/services', label: 'Services' },
    { to: '/catalog', label: 'Pricing' },
    { to: '/contact', label: 'Contact' },
  ]

  const isActiveLink = (path: string) => location.pathname === path

  return (
    <>
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-neutral-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <span className="text-lg font-semibold text-neutral-900">
                Veltora
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    'text-sm font-medium transition-colors',
                    isActiveLink(link.to)
                      ? 'text-brand-600'
                      : 'text-neutral-600 hover:text-neutral-900'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {isAuthenticated && user ? (
                // Authenticated user
                <>
                  {/* Balance (desktop) */}
                  <Link
                    to="/wallet"
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
                  >
                    <Wallet className="h-4 w-4" />
                    ${balance.toLocaleString()}
                  </Link>

                  {/* Theme toggle */}
                  <button
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="hidden sm:flex p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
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

                  {/* User menu (desktop) */}
                  <div className="hidden sm:block">
                    <UserMenu user={user} onLogout={handleLogout} />
                  </div>

                  {/* Mobile menu button */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="sm:hidden p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                    aria-label="Toggle menu"
                  >
                    {mobileMenuOpen ? (
                      <X className="h-5 w-5" />
                    ) : (
                      <Menu className="h-5 w-5" />
                    )}
                  </button>
                </>
              ) : (
                // Not authenticated
                <>
                  {/* Desktop buttons */}
                  <Link
                    to="/login"
                    className="hidden sm:block text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className={cn(
                      'hidden sm:inline-flex items-center justify-center h-9 px-4 rounded-lg',
                      'bg-brand-500 text-white text-sm font-medium',
                      'hover:bg-brand-600 transition-colors'
                    )}
                  >
                    Create account
                  </Link>

                  {/* Mobile menu button */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="sm:hidden p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                    aria-label="Toggle menu"
                  >
                    {mobileMenuOpen ? (
                      <X className="h-5 w-5" />
                    ) : (
                      <Menu className="h-5 w-5" />
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 sm:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Menu panel */}
          <div className="absolute top-16 left-0 right-0 bg-white border-b border-neutral-200 shadow-lg animate-slide-down">
            <nav className="max-w-7xl mx-auto px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'block px-4 py-3 rounded-lg text-base font-medium transition-colors',
                    isActiveLink(link.to)
                      ? 'bg-brand-50 text-brand-600'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {isAuthenticated && user ? (
                <>
                  <div className="border-t border-neutral-100 my-3" />

                  {/* Balance */}
                  <Link
                    to="/wallet"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-50 text-green-700 font-medium"
                  >
                    <Wallet className="h-5 w-5" />
                    Balance: ${balance.toLocaleString()}
                  </Link>

                  {/* Dashboard */}
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-3 rounded-lg text-base font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    Dashboard
                  </Link>

                  {/* Profile */}
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-3 rounded-lg text-base font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    Profile
                  </Link>

                  {/* Theme toggle */}
                  <button
                    onClick={() => {
                      setTheme(theme === 'dark' ? 'light' : 'dark')
                    }}
                    className="flex items-center gap-2 w-full px-4 py-3 rounded-lg text-base font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="h-5 w-5" />
                        Light mode
                      </>
                    ) : (
                      <>
                        <Moon className="h-5 w-5" />
                        Dark mode
                      </>
                    )}
                  </button>

                  <div className="border-t border-neutral-100 my-3" />

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 rounded-lg text-base font-medium text-danger-600 hover:bg-danger-50 text-left"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <div className="border-t border-neutral-100 my-3" />

                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-3 rounded-lg text-base font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    Sign in
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-3 rounded-lg text-base font-medium text-white bg-brand-500 hover:bg-brand-600 text-center"
                  >
                    Create account
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}

function PublicFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-white border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <span className="text-lg font-semibold text-neutral-900">
                Veltora
              </span>
            </div>
            <p className="text-sm text-neutral-500 max-w-sm">
              We build software that gives people back their time.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">
              Company
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/about"
                  className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/catalog"
                  className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  Pricing
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">
              Legal
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/privacy"
                  className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-neutral-200">
          <p className="text-sm text-neutral-400 text-center">
            &copy; {currentYear} Veltora Technologies LLC. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
