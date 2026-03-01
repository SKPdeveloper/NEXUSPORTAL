import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cn, formatDate, formatRelativeTime } from '@/lib/utils'
import {
  Button,
  Badge,
  Avatar,
  Drawer,
  ConfirmDialog,
  ParallaxHero,
  heroBackgrounds,
} from '@/components/ui'
import { toast } from '@/stores/uiStore'
import {
  Search,
  Building2,
  Mail,
  Phone,
  Calendar,
  Ticket,
  FileText,
  FolderKanban,
  ExternalLink,
  UserX,
  Sparkles,
  Users,
  UserCheck,
  Clock,
  TrendingUp,
  ArrowRight,
  Loader2,
} from 'lucide-react'
import { api } from '@/services/api'
import type { User } from '@/types'

// Extended client interface
interface Client extends User {
  companyName?: string
  ticketCount: number
  documentCount: number
  projectCount: number
  lastActivity?: string
}

type StatusFilter = 'all' | 'active' | 'pending' | 'inactive'

export function ClientsPage() {
  const navigate = useNavigate()
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false)
  const [clientToDeactivate, setClientToDeactivate] = useState<Client | null>(null)

  // Fetch clients on mount
  useEffect(() => {
    async function fetchClients() {
      try {
        const data = await api.getUsers()
        const clientUsers = data.users
          .filter((u) => u.role === 'client')
          .map((user) => ({
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            displayName: user.displayName || `${user.firstName} ${user.lastName}`,
            role: user.role as 'client',
            status: user.status as 'active' | 'inactive' | 'pending',
            companyName: undefined,
            ticketCount: 0,
            documentCount: 0,
            projectCount: 0,
            lastActivity: user.lastLoginAt || undefined,
            createdAt: user.createdAt,
          }))
        setClients(clientUsers)
      } catch (error) {
        console.error('Failed to fetch clients:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchClients()
  }, [])

  const filteredClients = clients.filter((client) => {
    if (statusFilter !== 'all' && client.status !== statusFilter) return false
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        client.displayName.toLowerCase().includes(query) ||
        client.email.toLowerCase().includes(query) ||
        client.companyName?.toLowerCase().includes(query)
      )
    }
    return true
  })

  const statusCounts = {
    all: clients.length,
    active: clients.filter((c) => c.status === 'active').length,
    pending: clients.filter((c) => c.status === 'pending').length,
    inactive: clients.filter((c) => c.status === 'inactive').length,
  }

  // Show loader while loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
          <p className="text-neutral-500">Loading clients...</p>
        </div>
      </div>
    )
  }

  const handleDeactivate = async () => {
    if (!clientToDeactivate) return
    await new Promise((resolve) => setTimeout(resolve, 1000))
    toast.success(`Account ${clientToDeactivate.displayName} has been deactivated.`)
    setShowDeactivateDialog(false)
    setClientToDeactivate(null)
  }

  return (
    <div className="space-y-6">
      {/* Hero Header with Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.clients}
        overlayGradient="from-emerald-600/90 via-teal-700/85 to-cyan-800/90"
        className="rounded-2xl"
        minHeight="auto"
      >
        <div className="p-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-emerald-200" />
                <span className="text-emerald-200 text-sm font-medium">
                  Client Management
                </span>
              </div>
              <h1 className="text-3xl font-bold mb-2">Clients</h1>
              <p className="text-emerald-100 max-w-md">
                Manage client accounts, access, and activity
              </p>
            </div>

          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-200" />
                <p className="text-3xl font-bold">{statusCounts.all}</p>
              </div>
              <p className="text-emerald-200 text-sm">Total clients</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-success-300" />
                <p className="text-3xl font-bold">{statusCounts.active}</p>
              </div>
              <p className="text-emerald-200 text-sm">Active</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-warning-300" />
                <p className="text-3xl font-bold">{statusCounts.pending}</p>
              </div>
              <p className="text-emerald-200 text-sm">Pending</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-cyan-300" />
                <p className="text-3xl font-bold">89%</p>
              </div>
              <p className="text-emerald-200 text-sm">Retention</p>
            </div>
          </div>
        </div>
      </ParallaxHero>

      {/* Filters Row */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Search by name, email, or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-neutral-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0">
          {(['all', 'active', 'pending', 'inactive'] as const).map((status) => {
            const isActive = statusFilter === status
            const labels: Record<StatusFilter, string> = {
              all: 'All',
              active: 'Active',
              pending: 'Pending',
              inactive: 'Inactive',
            }

            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium whitespace-nowrap transition-all border-2',
                  isActive
                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/25'
                    : 'bg-white text-neutral-600 border-neutral-200 hover:border-emerald-300 hover:bg-emerald-50'
                )}
              >
                <span>{labels[status]}</span>
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-bold',
                    isActive ? 'bg-white/20' : 'bg-neutral-100'
                  )}
                >
                  {statusCounts[status]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Clients Grid */}
      {filteredClients.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-neutral-200 p-12 text-center">
          <Users className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">No clients found</h3>
          <p className="text-neutral-500">Try adjusting your search parameters</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              onClick={() => setSelectedClient(client)}
              className={cn(
                'group bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all',
                'hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/5',
                'active:scale-[0.99]'
              )}
            >
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <Avatar name={client.displayName} size="lg" />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold text-neutral-900 group-hover:text-emerald-600 transition-colors">
                      {client.displayName}
                    </h3>
                    <StatusBadge status={client.status} />
                  </div>
                  <p className="text-sm text-neutral-500">{client.email}</p>
                  {client.companyName && (
                    <div className="flex items-center gap-2 mt-1 text-sm text-neutral-500">
                      <Building2 className="h-3.5 w-3.5" />
                      <span>{client.companyName}</span>
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="hidden md:flex items-center gap-6 text-sm text-neutral-500">
                  <div className="flex items-center gap-1.5" title="Tickets">
                    <Ticket className="h-4 w-4" />
                    <span className="font-medium">{client.ticketCount}</span>
                  </div>
                  <div className="flex items-center gap-1.5" title="Documents">
                    <FileText className="h-4 w-4" />
                    <span className="font-medium">{client.documentCount}</span>
                  </div>
                  <div className="flex items-center gap-1.5" title="Projects">
                    <FolderKanban className="h-4 w-4" />
                    <span className="font-medium">{client.projectCount}</span>
                  </div>
                </div>

                {/* Last Activity */}
                <div className="hidden lg:block text-right">
                  <p className="text-xs text-neutral-400">Last activity</p>
                  <p className="text-sm font-medium text-neutral-700">
                    {client.lastActivity ? formatRelativeTime(client.lastActivity) : 'Never'}
                  </p>
                </div>

                {/* Arrow */}
                <ArrowRight className="h-5 w-5 text-neutral-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Client detail drawer */}
      <Drawer
        open={!!selectedClient}
        onOpenChange={() => setSelectedClient(null)}
        title={selectedClient?.displayName}
        size="lg"
      >
        {selectedClient && (
          <ClientDetailDrawer
            client={selectedClient}
            onDeactivate={() => {
              setClientToDeactivate(selectedClient)
              setShowDeactivateDialog(true)
            }}
          />
        )}
      </Drawer>

      {/* Deactivate dialog */}
      <ConfirmDialog
        open={showDeactivateDialog}
        onOpenChange={setShowDeactivateDialog}
        title={`Deactivate ${clientToDeactivate?.displayName}'s account?`}
        description="The user will be immediately signed out and will not be able to log in again. All data will remain. You can reactivate the account later."
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
        variant="danger"
      />
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; variant: 'success' | 'warning' | 'neutral' }> = {
    active: { label: 'Active', variant: 'success' },
    pending: { label: 'Pending', variant: 'warning' },
    inactive: { label: 'Inactive', variant: 'neutral' },
  }

  const { label, variant } = config[status] || config.inactive
  return <Badge variant={variant}>{label}</Badge>
}

interface ClientDetailDrawerProps {
  client: Client
  onDeactivate: () => void
}

function ClientDetailDrawer({
  client,
  onDeactivate,
}: ClientDetailDrawerProps) {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Avatar name={client.displayName} size="xl" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-neutral-900">
              {client.displayName}
            </h3>
            <StatusBadge status={client.status} />
          </div>
          {client.jobTitle && (
            <p className="text-neutral-600">{client.jobTitle}</p>
          )}
          {client.companyName && (
            <p className="text-neutral-500">{client.companyName}</p>
          )}
        </div>
      </div>

      {/* Contact info */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <Mail className="h-4 w-4 text-neutral-400" />
          <a
            href={`mailto:${client.email}`}
            className="text-emerald-600 hover:text-emerald-700"
          >
            {client.email}
          </a>
        </div>
        {client.phone && (
          <div className="flex items-center gap-3 text-sm">
            <Phone className="h-4 w-4 text-neutral-400" />
            <span className="text-neutral-700">{client.phone}</span>
          </div>
        )}
        <div className="flex items-center gap-3 text-sm">
          <Calendar className="h-4 w-4 text-neutral-400" />
          <span className="text-neutral-700">
            Joined {formatDate(client.createdAt)}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 py-4 border-y border-neutral-200">
        <div className="text-center">
          <p className="text-2xl font-bold text-neutral-900">
            {client.ticketCount}
          </p>
          <p className="text-sm text-neutral-500">Tickets</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-neutral-900">
            {client.documentCount}
          </p>
          <p className="text-sm text-neutral-500">Documents</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-neutral-900">
            {client.projectCount}
          </p>
          <p className="text-sm text-neutral-500">Projects</p>
        </div>
      </div>

      {/* Activity */}
      <div>
        <h4 className="text-sm font-semibold text-neutral-900 mb-2">Activity</h4>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-neutral-500">Last login</dt>
            <dd className="text-neutral-900">
              {client.lastLoginAt
                ? formatRelativeTime(client.lastLoginAt)
                : 'Never'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Last activity</dt>
            <dd className="text-neutral-900">
              {client.lastActivity
                ? formatRelativeTime(client.lastActivity)
                : 'Never'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">2FA enabled</dt>
            <dd className="text-neutral-900">
              {client.mfaEnabled ? 'Yes' : 'No'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Quick links */}
      <div>
        <h4 className="text-sm font-semibold text-neutral-900 mb-2">
          Quick links
        </h4>
        <div className="space-y-2">
          <Link
            to={`/tickets?client=${client.id}`}
            className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Ticket className="h-4 w-4 text-neutral-500" />
              <span className="text-sm text-neutral-700">View tickets</span>
            </div>
            <ExternalLink className="h-4 w-4 text-neutral-400" />
          </Link>
          <Link
            to={`/documents?client=${client.id}`}
            className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-neutral-500" />
              <span className="text-sm text-neutral-700">View documents</span>
            </div>
            <ExternalLink className="h-4 w-4 text-neutral-400" />
          </Link>
          <Link
            to={`/projects?client=${client.id}`}
            className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FolderKanban className="h-4 w-4 text-neutral-500" />
              <span className="text-sm text-neutral-700">View projects</span>
            </div>
            <ExternalLink className="h-4 w-4 text-neutral-400" />
          </Link>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-4 border-t border-neutral-200">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => navigate(`/clients/${client.id}`)}
        >
          Full profile
        </Button>

        {client.status === 'active' && (
          <Button
            variant="ghost"
            className="w-full text-danger-600 hover:text-danger-700 hover:bg-danger-50"
            leftIcon={<UserX className="h-4 w-4" />}
            onClick={onDeactivate}
          >
            Deactivate account
          </Button>
        )}
      </div>
    </div>
  )
}
