import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import {
  Users,
  FileText,
  Palette,
  Shield,
  Settings,
  Activity,
  Database,
  Bell,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  Clock,
  Sparkles,
  Server,
  HardDrive,
  Zap,
  Key,
} from 'lucide-react'

interface AdminModule {
  title: string
  description: string
  icon: React.ElementType
  href: string
  badge?: string
  badgeType?: 'info' | 'warning'
  color: string
}

interface SystemStatus {
  name: string
  status: 'operational' | 'degraded' | 'down'
  lastChecked: string
}

const modules: AdminModule[] = [
  {
    title: 'Users',
    description: 'Manage staff accounts, roles, and permissions',
    icon: Users,
    href: '/admin/users',
    badge: '24 users',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    title: 'Audit Log',
    description: 'View system activity and security events',
    icon: FileText,
    href: '/admin/audit',
    badge: '128 events today',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    title: 'Branding',
    description: 'Customize portal appearance and branding',
    icon: Palette,
    href: '/admin/branding',
    color: 'from-pink-500 to-rose-600',
  },
  {
    title: 'Security',
    description: 'Configure authentication, SSO, and security policies',
    icon: Shield,
    href: '/admin/security',
    badge: '2 alerts',
    badgeType: 'warning',
    color: 'from-amber-500 to-orange-600',
  },
  {
    title: 'Notifications',
    description: 'Configure email templates and notification rules',
    icon: Bell,
    href: '/admin/notifications',
    color: 'from-purple-500 to-fuchsia-600',
  },
  {
    title: 'Integrations',
    description: 'Connect external services and APIs',
    icon: Database,
    href: '/admin/integrations',
    color: 'from-cyan-500 to-blue-600',
  },
]

const systemStatus: SystemStatus[] = [
  { name: 'API Server', status: 'operational', lastChecked: '2 min ago' },
  { name: 'Database', status: 'operational', lastChecked: '2 min ago' },
  { name: 'File Storage', status: 'operational', lastChecked: '5 min ago' },
  { name: 'Email Service', status: 'degraded', lastChecked: '1 min ago' },
  { name: 'Background Jobs', status: 'operational', lastChecked: '3 min ago' },
]

const quickStats = [
  { label: 'Total Users', value: '24', icon: Users, change: '+2 this week' },
  { label: 'Active Sessions', value: '18', icon: Zap, change: 'Current' },
  { label: 'Storage Used', value: '45.2 GB', icon: HardDrive, change: '72% of quota' },
  { label: 'API Requests Today', value: '12.4K', icon: Server, change: '+8% vs avg' },
]

function getStatusColor(status: SystemStatus['status']) {
  switch (status) {
    case 'operational':
      return 'bg-success-500'
    case 'degraded':
      return 'bg-warning-500'
    case 'down':
      return 'bg-danger-500'
  }
}

function getStatusIcon(status: SystemStatus['status']) {
  switch (status) {
    case 'operational':
      return <CheckCircle className="h-4 w-4 text-success-500" />
    case 'degraded':
      return <AlertTriangle className="h-4 w-4 text-warning-500" />
    case 'down':
      return <AlertTriangle className="h-4 w-4 text-danger-500" />
  }
}

export function AdminPage() {
  const operationalCount = systemStatus.filter(s => s.status === 'operational').length
  const allOperational = operationalCount === systemStatus.length

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 via-slate-900 to-zinc-900 rounded-2xl p-8 text-white">
        <div className="absolute inset-0 bg-grid-white/5" />
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-slate-400" />
              <span className="text-slate-400 text-sm font-medium">
                Control Panel
              </span>
            </div>
            <h1 className="text-3xl font-bold mb-2">Administration</h1>
            <p className="text-slate-400 max-w-md">
              System configuration and management tools
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl',
              allOperational ? 'bg-success-500/20 text-success-400' : 'bg-warning-500/20 text-warning-400'
            )}>
              {allOperational ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <AlertTriangle className="h-5 w-5" />
              )}
              <span className="text-sm font-medium">
                {allOperational ? 'All systems operational' : 'Partial issues'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {quickStats.map((stat) => (
            <div key={stat.label} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className="h-5 w-5 text-slate-400" />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-slate-400 text-sm">{stat.label}</p>
              <p className="text-xs text-slate-500 mt-1">{stat.change}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Admin modules grid */}
      <div>
        <h2 className="text-lg font-semibold text-neutral-900 mb-4">
          Administration Modules
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((module) => (
            <Link
              key={module.href}
              to={module.href}
              className="group bg-white border-2 border-neutral-200 rounded-2xl p-6 hover:border-neutral-300 hover:shadow-xl hover:shadow-neutral-500/5 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={cn(
                  'h-14 w-14 rounded-xl flex items-center justify-center bg-gradient-to-br transition-transform group-hover:scale-110',
                  module.color
                )}>
                  <module.icon className="h-7 w-7 text-white" />
                </div>
                <ArrowRight className="h-5 w-5 text-neutral-300 group-hover:text-neutral-500 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-semibold text-neutral-900 mb-1 text-lg">
                {module.title}
              </h3>
              <p className="text-sm text-neutral-500 mb-3">
                {module.description}
              </p>
              {module.badge && (
                <span
                  className={cn(
                    'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium',
                    module.badgeType === 'warning'
                      ? 'bg-warning-100 text-warning-700'
                      : 'bg-neutral-100 text-neutral-600'
                  )}
                >
                  {module.badge}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* System status & Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-neutral-900">System Status</h3>
                <p className="text-xs text-neutral-500">Auto-refresh: 5 min</p>
              </div>
            </div>
            <span className="text-xs text-neutral-500 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Updated now
            </span>
          </div>

          <div className="space-y-3">
            {systemStatus.map((service) => (
              <div
                key={service.name}
                className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className={cn('h-2.5 w-2.5 rounded-full', getStatusColor(service.status))} />
                  <span className="text-sm font-medium text-neutral-900">
                    {service.name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusIcon(service.status)}
                  <span className="text-xs text-neutral-500">
                    {service.lastChecked}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-neutral-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-700">Overall Status</span>
              <span className={cn(
                'inline-flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full',
                allOperational
                  ? 'bg-success-100 text-success-700'
                  : 'bg-warning-100 text-warning-700'
              )}>
                {allOperational ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    All operational
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4" />
                    Partial issues
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Recent admin activity */}
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Settings className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-semibold text-neutral-900">Recent Activity</h3>
            </div>
            <Link
              to="/admin/audit"
              className="text-sm text-brand-600 hover:text-brand-700 font-medium"
            >
              All events →
            </Link>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-neutral-50 rounded-xl">
              <div className="h-10 w-10 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-white">AS</span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-neutral-700">
                  <span className="font-semibold">Admin Smith</span> updated branding settings
                </p>
                <p className="text-xs text-neutral-500">15 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-neutral-50 rounded-xl">
              <div className="h-10 w-10 bg-gradient-to-br from-success-500 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-white">JD</span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-neutral-700">
                  <span className="font-semibold">Jane Doe</span> created new user account
                </p>
                <p className="text-xs text-neutral-500">1 hour ago</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-neutral-50 rounded-xl">
              <div className="h-10 w-10 bg-gradient-to-br from-warning-500 to-orange-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-white">MK</span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-neutral-700">
                  <span className="font-semibold">Mike Kim</span> modified security policy
                </p>
                <p className="text-xs text-neutral-500">3 hours ago</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-neutral-50 rounded-xl">
              <div className="h-10 w-10 bg-gradient-to-br from-neutral-400 to-neutral-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Key className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-neutral-700">
                  <span className="font-semibold">System</span> completed backup
                </p>
                <p className="text-xs text-neutral-500">6 hours ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* License info */}
      <div className="relative overflow-hidden bg-gradient-to-r from-brand-500 via-brand-600 to-brand-700 rounded-2xl p-6 text-white">
        <div className="absolute inset-0 bg-grid-white/10" />
        <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-brand-200" />
              <span className="text-brand-200 text-sm font-medium">License</span>
            </div>
            <h3 className="font-bold text-xl">Enterprise License</h3>
            <p className="text-brand-100 text-sm mt-1">
              License valid until December 31, 2026. Includes unlimited users and premium support.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-4 py-2 bg-white/20 rounded-full text-sm font-semibold flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Active
            </span>
            <Link to="/admin/license">
              <Button className="bg-white text-brand-600 hover:bg-brand-50">
                Manage License
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
