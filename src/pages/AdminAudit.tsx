import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  Button,
  Input,
  Badge,
  Select,
} from '@/components/ui'
import {
  ArrowLeft,
  Search,
  Download,
  Filter,
  Calendar,
  User,
  Settings,
  Shield,
  FileText,
  Ticket,
  LogIn,
  LogOut,
  UserPlus,
  UserMinus,
  Edit,
  Trash2,
  Eye,
  Upload,
  Key,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

type EventCategory = 'all' | 'auth' | 'users' | 'tickets' | 'documents' | 'settings' | 'security'
type EventSeverity = 'info' | 'warning' | 'critical'

interface AuditEvent {
  id: string
  timestamp: string
  category: EventCategory
  severity: EventSeverity
  action: string
  description: string
  actor: {
    name: string
    email: string
    role: string
  }
  target?: string
  ipAddress: string
  userAgent: string
  metadata?: Record<string, string>
}

const mockEvents: AuditEvent[] = [
  {
    id: '1',
    timestamp: '2025-02-28 14:32:15',
    category: 'auth',
    severity: 'info',
    action: 'user.login',
    description: 'User logged in successfully',
    actor: { name: 'Admin Smith', email: 'admin@veltora.io', role: 'admin' },
    ipAddress: '192.168.1.105',
    userAgent: 'Chrome 121 / Windows 11',
  },
  {
    id: '2',
    timestamp: '2025-02-28 14:28:03',
    category: 'users',
    severity: 'info',
    action: 'user.invite',
    description: 'New user invitation sent',
    actor: { name: 'Jane Doe', email: 'jane.doe@veltora.io', role: 'manager' },
    target: 'alex@startup.io',
    ipAddress: '192.168.1.42',
    userAgent: 'Firefox 122 / macOS',
  },
  {
    id: '3',
    timestamp: '2025-02-28 14:15:47',
    category: 'tickets',
    severity: 'info',
    action: 'ticket.status_change',
    description: 'Ticket status changed from Open to Resolved',
    actor: { name: 'Mike Kim', email: 'mike.kim@veltora.io', role: 'manager' },
    target: 'Ticket #1247',
    ipAddress: '192.168.1.88',
    userAgent: 'Safari 17 / macOS',
    metadata: { oldStatus: 'open', newStatus: 'resolved' },
  },
  {
    id: '4',
    timestamp: '2025-02-28 13:58:22',
    category: 'security',
    severity: 'warning',
    action: 'auth.failed_login',
    description: 'Failed login attempt (incorrect password)',
    actor: { name: 'Unknown', email: 'admin@veltora.io', role: 'unknown' },
    ipAddress: '45.33.32.156',
    userAgent: 'Chrome 120 / Linux',
  },
  {
    id: '5',
    timestamp: '2025-02-28 13:45:11',
    category: 'documents',
    severity: 'info',
    action: 'document.upload',
    description: 'Document uploaded to client folder',
    actor: { name: 'Jane Doe', email: 'jane.doe@veltora.io', role: 'manager' },
    target: 'Contract_2025.pdf',
    ipAddress: '192.168.1.42',
    userAgent: 'Firefox 122 / macOS',
  },
  {
    id: '6',
    timestamp: '2025-02-28 13:30:08',
    category: 'settings',
    severity: 'info',
    action: 'settings.branding_update',
    description: 'Portal branding settings updated',
    actor: { name: 'Admin Smith', email: 'admin@veltora.io', role: 'admin' },
    ipAddress: '192.168.1.105',
    userAgent: 'Chrome 121 / Windows 11',
    metadata: { field: 'logo', action: 'replaced' },
  },
  {
    id: '7',
    timestamp: '2025-02-28 12:15:33',
    category: 'security',
    severity: 'critical',
    action: 'security.password_reset',
    description: 'Password reset initiated for user account',
    actor: { name: 'Admin Smith', email: 'admin@veltora.io', role: 'admin' },
    target: 'mike.kim@veltora.io',
    ipAddress: '192.168.1.105',
    userAgent: 'Chrome 121 / Windows 11',
  },
  {
    id: '8',
    timestamp: '2025-02-28 11:42:19',
    category: 'users',
    severity: 'warning',
    action: 'user.suspend',
    description: 'User account suspended',
    actor: { name: 'Admin Smith', email: 'admin@veltora.io', role: 'admin' },
    target: 'john.martinez@veltora.io',
    ipAddress: '192.168.1.105',
    userAgent: 'Chrome 121 / Windows 11',
  },
  {
    id: '9',
    timestamp: '2025-02-28 10:20:45',
    category: 'auth',
    severity: 'info',
    action: 'user.logout',
    description: 'User logged out',
    actor: { name: 'Sarah Lee', email: 'sarah.lee@veltora.io', role: 'manager' },
    ipAddress: '192.168.1.67',
    userAgent: 'Edge 121 / Windows 11',
  },
  {
    id: '10',
    timestamp: '2025-02-28 09:15:02',
    category: 'tickets',
    severity: 'info',
    action: 'ticket.create',
    description: 'New support ticket created',
    actor: { name: 'Client: TechFlow Inc', email: 'contact@techflow.io', role: 'client' },
    target: 'Ticket #1248',
    ipAddress: '203.45.167.89',
    userAgent: 'Chrome 121 / Windows 10',
  },
]

function getCategoryIcon(category: EventCategory) {
  switch (category) {
    case 'auth':
      return LogIn
    case 'users':
      return User
    case 'tickets':
      return Ticket
    case 'documents':
      return FileText
    case 'settings':
      return Settings
    case 'security':
      return Shield
    default:
      return Settings
  }
}

function getActionIcon(action: string) {
  if (action.includes('login')) return <LogIn className="h-4 w-4" />
  if (action.includes('logout')) return <LogOut className="h-4 w-4" />
  if (action.includes('invite') || action.includes('create')) return <UserPlus className="h-4 w-4" />
  if (action.includes('suspend') || action.includes('delete')) return <UserMinus className="h-4 w-4" />
  if (action.includes('update') || action.includes('change')) return <Edit className="h-4 w-4" />
  if (action.includes('upload')) return <Upload className="h-4 w-4" />
  if (action.includes('password')) return <Key className="h-4 w-4" />
  if (action.includes('failed')) return <AlertTriangle className="h-4 w-4" />
  return <Eye className="h-4 w-4" />
}

function getSeverityBadge(severity: EventSeverity) {
  switch (severity) {
    case 'info':
      return <Badge variant="info" size="sm">Info</Badge>
    case 'warning':
      return <Badge variant="warning" size="sm">Warning</Badge>
    case 'critical':
      return <Badge variant="danger" size="sm">Critical</Badge>
  }
}

export function AdminAuditPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<EventCategory>('all')
  const [dateRange, setDateRange] = useState('7d')
  const [currentPage, setCurrentPage] = useState(1)
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)

  const filteredEvents = mockEvents.filter((event) => {
    const matchesSearch =
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.actor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.actor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (event.target && event.target.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesCategory = categoryFilter === 'all' || event.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  const handleExport = () => {
    // Mock export functionality
    const csv = [
      'Timestamp,Category,Action,Description,Actor,Target,IP Address',
      ...filteredEvents.map((e) =>
        `"${e.timestamp}","${e.category}","${e.action}","${e.description}","${e.actor.email}","${e.target || ''}","${e.ipAddress}"`
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Admin
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900">Audit Log</h1>
          <p className="text-neutral-500 mt-1">
            Review system activity and security events.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleExport}
          leftIcon={<Download className="h-4 w-4" />}
        >
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Select
          value={categoryFilter}
          onValueChange={(value) => setCategoryFilter(value as EventCategory)}
          placeholder="Category"
          options={[
            { value: 'all', label: 'All Events' },
            { value: 'auth', label: 'Authentication' },
            { value: 'users', label: 'Users' },
            { value: 'tickets', label: 'Tickets' },
            { value: 'documents', label: 'Documents' },
            { value: 'settings', label: 'Settings' },
            { value: 'security', label: 'Security' },
          ]}
          className="w-40"
        />
        <Select
          value={dateRange}
          onValueChange={setDateRange}
          placeholder="Date range"
          options={[
            { value: '24h', label: 'Last 24 hours' },
            { value: '7d', label: 'Last 7 days' },
            { value: '30d', label: 'Last 30 days' },
            { value: '90d', label: 'Last 90 days' },
          ]}
          className="w-40"
        />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-neutral-900">128</p>
          <p className="text-sm text-neutral-500">Total Events</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-success-600">115</p>
          <p className="text-sm text-neutral-500">Info Events</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-warning-600">10</p>
          <p className="text-sm text-neutral-500">Warnings</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-danger-600">3</p>
          <p className="text-sm text-neutral-500">Critical</p>
        </div>
      </div>

      {/* Events list */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-neutral-100">
          {filteredEvents.map((event) => {
            const CategoryIcon = getCategoryIcon(event.category)
            const isExpanded = expandedEvent === event.id

            return (
              <div key={event.id} className="hover:bg-neutral-50">
                <button
                  onClick={() => setExpandedEvent(isExpanded ? null : event.id)}
                  className="w-full text-left p-4"
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className={cn(
                        'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
                        event.severity === 'critical'
                          ? 'bg-danger-100'
                          : event.severity === 'warning'
                          ? 'bg-warning-100'
                          : 'bg-neutral-100'
                      )}
                    >
                      <CategoryIcon
                        className={cn(
                          'h-5 w-5',
                          event.severity === 'critical'
                            ? 'text-danger-600'
                            : event.severity === 'warning'
                            ? 'text-warning-600'
                            : 'text-neutral-600'
                        )}
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-neutral-900">
                          {event.description}
                        </span>
                        {getSeverityBadge(event.severity)}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {event.actor.name}
                        </span>
                        {event.target && (
                          <span>Target: {event.target}</span>
                        )}
                        <span>{event.timestamp}</span>
                      </div>
                    </div>

                    {/* Action code */}
                    <code className="text-xs bg-neutral-100 px-2 py-1 rounded text-neutral-600 hidden sm:block">
                      {event.action}
                    </code>
                  </div>
                </button>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="px-4 pb-4">
                    <div className="ml-14 p-4 bg-neutral-50 rounded-lg space-y-3">
                      <div className="grid sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-neutral-500 text-xs mb-1">Actor</p>
                          <p className="font-medium text-neutral-900">{event.actor.name}</p>
                          <p className="text-neutral-600">{event.actor.email}</p>
                          <p className="text-neutral-500 capitalize">{event.actor.role}</p>
                        </div>
                        <div>
                          <p className="text-neutral-500 text-xs mb-1">Technical Details</p>
                          <p className="text-neutral-600">IP: {event.ipAddress}</p>
                          <p className="text-neutral-600">{event.userAgent}</p>
                        </div>
                      </div>
                      {event.metadata && (
                        <div>
                          <p className="text-neutral-500 text-xs mb-1">Metadata</p>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(event.metadata).map(([key, value]) => (
                              <span
                                key={key}
                                className="inline-flex items-center px-2 py-1 bg-white rounded border border-neutral-200 text-xs"
                              >
                                <span className="text-neutral-500">{key}:</span>
                                <span className="ml-1 text-neutral-700">{value}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {filteredEvents.length === 0 && (
          <div className="py-12 text-center">
            <FileText className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
            <p className="text-neutral-500">No events found matching your criteria.</p>
          </div>
        )}

        {/* Pagination */}
        <div className="border-t border-neutral-200 px-4 py-3 flex items-center justify-between bg-neutral-50">
          <p className="text-sm text-neutral-500">
            Showing 1-10 of {filteredEvents.length} events
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-neutral-600 px-3">
              Page {currentPage}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Retention notice */}
      <div className="bg-brand-50 border border-brand-200 rounded-lg p-4 flex items-start gap-3">
        <Shield className="h-5 w-5 text-brand-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-brand-800">
            Audit Log Retention Policy
          </p>
          <p className="text-sm text-brand-600 mt-1">
            Audit logs are retained for 365 days. For compliance purposes, exported logs should be stored
            according to your organization's data retention policies.
          </p>
        </div>
      </div>
    </div>
  )
}
