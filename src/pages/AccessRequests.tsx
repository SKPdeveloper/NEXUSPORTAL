import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useRegistrationStore, type PendingUser } from '@/stores/registrationStore'
import { toast } from '@/stores/uiStore'
import { Button, Badge, Input, Textarea } from '@/components/ui'
import type { RegistrationRequestStatus } from '@/types'
import {
  UserPlus,
  Clock,
  CheckCircle,
  XCircle,
  Mail,
  Building2,
  Calendar,
  Search,
  Trash2,
  AlertCircle,
  Users,
} from 'lucide-react'

// Status configuration
const statusConfig: Record<RegistrationRequestStatus, {
  label: string
  icon: React.ElementType
  color: string
  bg: string
  gradient: string
  badgeVariant: 'warning' | 'success' | 'danger'
}> = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-amber-600',
    bg: 'bg-amber-100',
    gradient: 'from-amber-500 to-orange-600',
    badgeVariant: 'warning',
  },
  approved: {
    label: 'Active',
    icon: CheckCircle,
    color: 'text-green-600',
    bg: 'bg-green-100',
    gradient: 'from-green-500 to-emerald-600',
    badgeVariant: 'success',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    color: 'text-red-600',
    bg: 'bg-red-100',
    gradient: 'from-red-500 to-rose-600',
    badgeVariant: 'danger',
  },
}

// Statistics component
function StatCard({
  label,
  value,
  icon: Icon,
  gradient,
}: {
  label: string
  value: number
  icon: React.ElementType
  gradient: string
}) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 hover:shadow-lg hover:border-neutral-300 transition-all duration-300">
      <div className="flex items-center gap-3">
        <div className={cn(
          'h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-md',
          gradient
        )}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold text-neutral-900">{value}</p>
          <p className="text-sm text-neutral-500">{label}</p>
        </div>
      </div>
    </div>
  )
}

// User card component
function UserCard({
  user,
  onApprove,
  onReject,
  onDelete,
}: {
  user: PendingUser
  onApprove: () => void
  onReject: (reason?: string) => void
  onDelete: () => void
}) {
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const config = statusConfig[user.status]
  const StatusIcon = config.icon

  const handleReject = () => {
    onReject(rejectReason || undefined)
    setShowRejectModal(false)
    setRejectReason('')
  }

  return (
    <>
      <div className="group relative overflow-hidden bg-white border border-neutral-200 rounded-xl hover:shadow-lg hover:border-neutral-300 transition-all duration-300">
        {/* Status indicator */}
        <div className={cn(
          'absolute top-0 left-0 w-1 h-full bg-gradient-to-b',
          config.gradient
        )} />

        <div className="p-5 pl-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className={cn(
                'h-12 w-12 rounded-full flex items-center justify-center font-semibold text-lg',
                'bg-gradient-to-br from-brand-500 to-purple-600 text-white shadow-md'
              )}>
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div>
                <h3 className="font-semibold text-neutral-900">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="text-sm text-neutral-500 flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {user.email}
                </p>
              </div>
            </div>
            <Badge variant={config.badgeVariant} size="sm">
              <StatusIcon className="h-3.5 w-3.5 mr-1" />
              {config.label}
            </Badge>
          </div>

          {/* Details */}
          <div className="flex items-center gap-4 mb-4 text-sm text-neutral-600">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-neutral-400" />
              <span>{user.company}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-neutral-400" />
              <span>{new Date(user.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}</span>
            </div>
          </div>

          {/* Review result */}
          {user.status !== 'pending' && user.reviewedAt && (
            <div className={cn(
              'rounded-lg p-3 mb-4 text-sm',
              user.status === 'approved' ? 'bg-green-50' : 'bg-red-50'
            )}>
              <p className={user.status === 'approved' ? 'text-green-700' : 'text-red-700'}>
                <span className="font-medium">
                  {user.status === 'approved' ? 'Approved' : 'Rejected'}
                </span>
                {' '}by {user.reviewedBy} • {new Date(user.reviewedAt).toLocaleDateString()}
              </p>
              {user.rejectionReason && (
                <p className="text-red-600 mt-1">
                  Reason: {user.rejectionReason}
                </p>
              )}
            </div>
          )}

          {/* Action buttons */}
          {user.status === 'pending' && (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={onApprove}
                leftIcon={<CheckCircle className="h-4 w-4" />}
                className="flex-1"
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowRejectModal(true)}
                leftIcon={<XCircle className="h-4 w-4" />}
                className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
              >
                Reject
              </Button>
            </div>
          )}

          {user.status !== 'pending' && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onDelete}
              leftIcon={<Trash2 className="h-4 w-4" />}
              className="text-neutral-500 hover:text-red-600 hover:bg-red-50"
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      {/* Rejection modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-neutral-900">Reject Registration</h3>
                <p className="text-sm text-neutral-500">
                  {user.firstName} {user.lastName} • {user.company}
                </p>
              </div>
            </div>

            <Textarea
              label="Reason (optional)"
              placeholder="Why is this registration being rejected?"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />

            <div className="flex gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowRejectModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleReject}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export function AccessRequestsPage() {
  const { user } = useAuthStore()
  const { pendingUsers, approveUser, rejectUser, deleteUser, getPendingCount } = useRegistrationStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<RegistrationRequestStatus | 'all'>('all')

  // Filtering
  const filteredUsers = pendingUsers.filter((u) => {
    if (statusFilter !== 'all' && u.status !== statusFilter) {
      return false
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        u.firstName.toLowerCase().includes(query) ||
        u.lastName.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.company.toLowerCase().includes(query)
      )
    }

    return true
  })

  // Statistics
  const pendingCount = pendingUsers.filter((u) => u.status === 'pending').length
  const approvedCount = pendingUsers.filter((u) => u.status === 'approved').length
  const rejectedCount = pendingUsers.filter((u) => u.status === 'rejected').length

  const handleApprove = (id: string) => {
    approveUser(id, user?.displayName || 'Manager')
    toast.success('Account approved. User can now sign in.')
  }

  const handleReject = (id: string, reason?: string) => {
    rejectUser(id, user?.displayName || 'Manager', reason)
    toast.success('Registration rejected.')
  }

  const handleDelete = (id: string) => {
    deleteUser(id)
    toast.success('User removed.')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">User Registrations</h1>
          <p className="text-neutral-500">Approve or reject new account requests</p>
        </div>
        {pendingCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl">
            <Clock className="h-5 w-5 text-amber-600" />
            <span className="text-sm font-medium text-amber-800">
              {pendingCount} awaiting review
            </span>
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Pending"
          value={pendingCount}
          icon={Clock}
          gradient="from-amber-500 to-orange-600"
        />
        <StatCard
          label="Active Users"
          value={approvedCount}
          icon={Users}
          gradient="from-green-500 to-emerald-600"
        />
        <StatCard
          label="Rejected"
          value={rejectedCount}
          icon={XCircle}
          gradient="from-red-500 to-rose-600"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by name, email, or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                statusFilter === status
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              )}
            >
              {status === 'all' ? 'All' : status === 'approved' ? 'Active' : statusConfig[status]?.label || status}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filteredUsers.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
          <div className="h-16 w-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="h-8 w-8 text-neutral-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            {pendingUsers.length === 0 ? 'No registrations yet' : 'No users match your filters'}
          </h3>
          <p className="text-neutral-500 max-w-sm mx-auto">
            {pendingUsers.length === 0
              ? 'New user registrations will appear here for review.'
              : 'Try adjusting your search or filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredUsers.map((u) => (
            <UserCard
              key={u.id}
              user={u}
              onApprove={() => handleApprove(u.id)}
              onReject={(reason) => handleReject(u.id, reason)}
              onDelete={() => handleDelete(u.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
