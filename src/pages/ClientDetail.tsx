import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { cn, formatDate, formatRelativeTime } from '@/lib/utils'
import { toast } from '@/stores/uiStore'
import {
  Button,
  Badge,
  Avatar,
  TicketStatusBadge,
  TicketPriorityBadge,
  ConfirmDialog,
} from '@/components/ui'
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Calendar,
  Shield,
  Ticket,
  FileText,
  FolderKanban,
  ExternalLink,
  MoreVertical,
  UserX,
  UserCheck,
  RefreshCw,
  Clock,
} from 'lucide-react'
import type { Ticket as TicketType, Document, Project } from '@/types'

// Mock client data
const mockClient = {
  id: '1',
  email: 'john.doe@acmecorp.com',
  firstName: 'John',
  lastName: 'Doe',
  displayName: 'John Doe',
  role: 'client',
  status: 'active',
  companyId: 'c1',
  companyName: 'Acme Corp',
  phone: '+1 555 123 4567',
  jobTitle: 'Product Manager',
  bio: 'Product lead at Acme Corp, focusing on fintech solutions.',
  mfaEnabled: true,
  createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
  lastLoginAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
}

const mockTickets: TicketType[] = [
  {
    id: '1',
    number: 'TKT-0042',
    subject: 'Transaction not categorized correctly',
    description: '',
    status: 'in_progress',
    priority: 'normal',
    category: 'technical',
    clientId: '1',
    clientName: 'John Doe',
    clientEmail: 'john@example.com',
    assignedToId: '2',
    assignedToName: 'Alex M.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    slaPaused: false,
    attachments: [],
    comments: [],
  },
  {
    id: '2',
    number: 'TKT-0041',
    subject: 'Unable to connect bank account',
    description: '',
    status: 'resolved',
    priority: 'high',
    category: 'technical',
    clientId: '1',
    clientName: 'John Doe',
    clientEmail: 'john@example.com',
    assignedToId: '2',
    assignedToName: 'Alex M.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    slaDeadline: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    slaPaused: false,
    attachments: [],
    comments: [],
  },
]

const mockDocuments = [
  { id: '1', title: 'Q1 2026 Report.pdf', sharedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '2', title: 'Service Agreement 2026.pdf', sharedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
]

const mockProjects = [
  { id: '1', name: 'Dashboard Redesign', status: 'active', progress: 60 },
]

const tabs = ['overview', 'tickets', 'documents', 'projects', 'activity'] as const
type Tab = (typeof tabs)[number]

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false)

  const client = mockClient

  const handleDeactivate = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    toast.success(`${client.displayName}'s account deactivated.`)
    setShowDeactivateDialog(false)
  }

  const handleReactivate = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    toast.success(`${client.displayName}'s account reactivated.`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <Link
            to="/clients"
            className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to clients
          </Link>

          <div className="flex items-start gap-4">
            <Avatar name={client.displayName} size="xl" />
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-neutral-900">
                  {client.displayName}
                </h1>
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
        </div>

        <div className="flex items-center gap-2">
          {client.status === 'active' ? (
            <Button
              variant="outline"
              onClick={() => setShowDeactivateDialog(true)}
              leftIcon={<UserX className="h-4 w-4" />}
            >
              Deactivate
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={handleReactivate}
              leftIcon={<UserCheck className="h-4 w-4" />}
            >
              Reactivate
            </Button>
          )}
          <button className="p-2 text-neutral-400 hover:text-neutral-600 rounded-lg hover:bg-neutral-100">
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-neutral-200">
        <nav className="flex gap-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'pb-3 text-sm font-medium capitalize whitespace-nowrap border-b-2 -mb-px transition-colors',
                activeTab === tab
                  ? 'border-brand-500 text-brand-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              )}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && <OverviewTab client={client} />}
      {activeTab === 'tickets' && <TicketsTab tickets={mockTickets} />}
      {activeTab === 'documents' && <DocumentsTab documents={mockDocuments} />}
      {activeTab === 'projects' && <ProjectsTab projects={mockProjects} />}
      {activeTab === 'activity' && <ActivityTab />}

      {/* Deactivate dialog */}
      <ConfirmDialog
        open={showDeactivateDialog}
        onOpenChange={setShowDeactivateDialog}
        title={`Deactivate ${client.displayName}'s account?`}
        description="They will be signed out immediately and won't be able to log back in. Their data remains intact. You can reactivate this account at any time."
        confirmLabel="Deactivate account"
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

function OverviewTab({ client }: { client: typeof mockClient }) {
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Contact info */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Contact information
          </h3>
          <dl className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-neutral-400 mt-0.5" />
              <div>
                <dt className="text-sm text-neutral-500">Email</dt>
                <dd className="text-neutral-900">{client.email}</dd>
              </div>
            </div>
            {client.phone && (
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-neutral-400 mt-0.5" />
                <div>
                  <dt className="text-sm text-neutral-500">Phone</dt>
                  <dd className="text-neutral-900">{client.phone}</dd>
                </div>
              </div>
            )}
            {client.companyName && (
              <div className="flex items-start gap-3">
                <Building2 className="h-5 w-5 text-neutral-400 mt-0.5" />
                <div>
                  <dt className="text-sm text-neutral-500">Company</dt>
                  <dd className="text-neutral-900">{client.companyName}</dd>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-neutral-400 mt-0.5" />
              <div>
                <dt className="text-sm text-neutral-500">Client since</dt>
                <dd className="text-neutral-900">{formatDate(client.createdAt)}</dd>
              </div>
            </div>
          </dl>
        </div>

        {client.bio && (
          <div className="bg-white border border-neutral-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">Bio</h3>
            <p className="text-neutral-600">{client.bio}</p>
          </div>
        )}

        {/* Recent tickets */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-neutral-900">
              Recent tickets
            </h3>
            <Link
              to={`/tickets?client=${client.id}`}
              className="text-sm text-brand-600 hover:text-brand-700"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {mockTickets.slice(0, 3).map((ticket) => (
              <Link
                key={ticket.id}
                to={`/tickets/${ticket.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                <div>
                  <p className="font-medium text-neutral-900">{ticket.subject}</p>
                  <p className="text-sm text-neutral-500">{ticket.number}</p>
                </div>
                <div className="flex items-center gap-2">
                  <TicketStatusBadge status={ticket.status} />
                  <TicketPriorityBadge priority={ticket.priority} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Stats */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Stats</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-600">
                <Ticket className="h-4 w-4" />
                <span>Tickets</span>
              </div>
              <span className="font-medium text-neutral-900">
                {mockTickets.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-600">
                <FileText className="h-4 w-4" />
                <span>Documents</span>
              </div>
              <span className="font-medium text-neutral-900">
                {mockDocuments.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-600">
                <FolderKanban className="h-4 w-4" />
                <span>Projects</span>
              </div>
              <span className="font-medium text-neutral-900">
                {mockProjects.length}
              </span>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Security
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-600">
                <Shield className="h-4 w-4" />
                <span>2FA enabled</span>
              </div>
              <Badge variant={client.mfaEnabled ? 'success' : 'neutral'}>
                {client.mfaEnabled ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-600">
                <Clock className="h-4 w-4" />
                <span>Last login</span>
              </div>
              <span className="text-neutral-900">
                {client.lastLoginAt
                  ? formatRelativeTime(client.lastLoginAt)
                  : 'Never'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TicketsTab({ tickets }: { tickets: TicketType[] }) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50">
            <th className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase">
              Ticket
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase hidden md:table-cell">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase hidden lg:table-cell">
              Priority
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase hidden lg:table-cell">
              Last update
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="hover:bg-neutral-50">
              <td className="px-4 py-4">
                <Link to={`/tickets/${ticket.id}`}>
                  <p className="font-medium text-neutral-900 hover:text-brand-600">
                    {ticket.subject}
                  </p>
                  <p className="text-sm text-neutral-500">{ticket.number}</p>
                </Link>
              </td>
              <td className="px-4 py-4 hidden md:table-cell">
                <TicketStatusBadge status={ticket.status} />
              </td>
              <td className="px-4 py-4 hidden lg:table-cell">
                <TicketPriorityBadge priority={ticket.priority} />
              </td>
              <td className="px-4 py-4 hidden lg:table-cell text-sm text-neutral-500">
                {formatRelativeTime(ticket.updatedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DocumentsTab({ documents }: { documents: typeof mockDocuments }) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50">
            <th className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase">
              Document
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase">
              Shared
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {documents.map((doc) => (
            <tr key={doc.id} className="hover:bg-neutral-50">
              <td className="px-4 py-4">
                <Link
                  to={`/documents/${doc.id}`}
                  className="flex items-center gap-3"
                >
                  <FileText className="h-5 w-5 text-neutral-400" />
                  <span className="font-medium text-neutral-900 hover:text-brand-600">
                    {doc.title}
                  </span>
                </Link>
              </td>
              <td className="px-4 py-4 text-sm text-neutral-500">
                {formatRelativeTime(doc.sharedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ProjectsTab({ projects }: { projects: typeof mockProjects }) {
  return (
    <div className="space-y-4">
      {projects.map((project) => (
        <Link
          key={project.id}
          to={`/projects/${project.id}`}
          className="block bg-white border border-neutral-200 rounded-xl p-6 hover:border-brand-300 transition-colors"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-neutral-900">
              {project.name}
            </h3>
            <Badge
              variant={project.status === 'active' ? 'success' : 'neutral'}
            >
              {project.status}
            </Badge>
          </div>
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-neutral-500">Progress</span>
              <span className="font-medium text-neutral-900">
                {project.progress}%
              </span>
            </div>
            <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full"
                style={{ width: `${project.progress}%` }}
              />
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

function ActivityTab() {
  const activities = [
    { type: 'login', description: 'Logged in', date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
    { type: 'ticket', description: 'Replied to ticket TKT-0042', date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
    { type: 'document', description: 'Downloaded Q1 2026 Report.pdf', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    { type: 'ticket', description: 'Created ticket TKT-0042', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    { type: 'login', description: 'Logged in', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
  ]

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">
        Recent activity
      </h3>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={index} className="flex items-start gap-4">
            <div className="h-2 w-2 mt-2 rounded-full bg-neutral-300" />
            <div className="flex-1">
              <p className="text-neutral-900">{activity.description}</p>
              <p className="text-sm text-neutral-500">
                {formatRelativeTime(activity.date)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
