import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { toast } from '@/stores/uiStore'
import {
  Button,
  Input,
  Badge,
  Modal,
  Select,
} from '@/components/ui'
import {
  ArrowLeft,
  Search,
  Plus,
  MoreVertical,
  Mail,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Key,
  UserCog,
} from 'lucide-react'
import type { UserRole } from '@/types'

interface StaffUser {
  id: string
  firstName: string
  lastName: string
  email: string
  role: UserRole
  status: 'active' | 'invited' | 'suspended'
  lastActive: string
  createdAt: string
}

type RoleFilter = 'all' | UserRole

const mockUsers: StaffUser[] = [
  {
    id: '1',
    firstName: 'Admin',
    lastName: 'Smith',
    email: 'admin@veltora.io',
    role: 'admin',
    status: 'active',
    lastActive: '2 minutes ago',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@veltora.io',
    role: 'manager',
    status: 'active',
    lastActive: '1 hour ago',
    createdAt: '2024-02-20',
  },
  {
    id: '3',
    firstName: 'Mike',
    lastName: 'Kim',
    email: 'mike.kim@veltora.io',
    role: 'manager',
    status: 'active',
    lastActive: '3 hours ago',
    createdAt: '2024-03-10',
  },
  {
    id: '4',
    firstName: 'Sarah',
    lastName: 'Lee',
    email: 'sarah.lee@veltora.io',
    role: 'manager',
    status: 'invited',
    lastActive: 'Never',
    createdAt: '2025-02-25',
  },
  {
    id: '5',
    firstName: 'John',
    lastName: 'Martinez',
    email: 'john.martinez@veltora.io',
    role: 'admin',
    status: 'suspended',
    lastActive: '1 week ago',
    createdAt: '2024-06-01',
  },
]

function getRoleBadge(role: UserRole) {
  switch (role) {
    case 'admin':
      return <Badge variant="danger" size="sm">Admin</Badge>
    case 'manager':
      return <Badge variant="info" size="sm">Manager</Badge>
    case 'client':
      return <Badge variant="neutral" size="sm">Client</Badge>
    default:
      return <Badge variant="neutral" size="sm">{role}</Badge>
  }
}

function getStatusBadge(status: StaffUser['status']) {
  switch (status) {
    case 'active':
      return (
        <span className="inline-flex items-center gap-1 text-success-600 text-sm">
          <CheckCircle className="h-4 w-4" />
          Active
        </span>
      )
    case 'invited':
      return (
        <span className="inline-flex items-center gap-1 text-warning-600 text-sm">
          <Mail className="h-4 w-4" />
          Invited
        </span>
      )
    case 'suspended':
      return (
        <span className="inline-flex items-center gap-1 text-danger-600 text-sm">
          <XCircle className="h-4 w-4" />
          Suspended
        </span>
      )
  }
}

export function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<StaffUser | null>(null)
  const [isActionsOpen, setIsActionsOpen] = useState<string | null>(null)

  // Form state for new user
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'manager' as UserRole,
  })

  const filteredUsers = mockUsers.filter((user) => {
    const matchesSearch =
      user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesRole = roleFilter === 'all' || user.role === roleFilter

    return matchesSearch && matchesRole
  })

  const handleCreateUser = () => {
    if (!newUser.firstName || !newUser.lastName || !newUser.email) {
      toast.error('Please fill in all required fields.')
      return
    }

    toast.success(`Invitation sent to ${newUser.email}.`)
    setIsCreateModalOpen(false)
    setNewUser({ firstName: '', lastName: '', email: '', role: 'manager' })
  }

  const handleResetPassword = (user: StaffUser) => {
    toast.success(`Password reset email sent to ${user.email}.`)
    setIsActionsOpen(null)
  }

  const handleSuspendUser = (user: StaffUser) => {
    toast.success(`${user.firstName} ${user.lastName} has been suspended.`)
    setIsActionsOpen(null)
  }

  const handleDeleteUser = (user: StaffUser) => {
    toast.success(`${user.firstName} ${user.lastName} has been removed.`)
    setIsActionsOpen(null)
  }

  const handleResendInvite = (user: StaffUser) => {
    toast.success(`Invitation resent to ${user.email}.`)
    setIsActionsOpen(null)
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
          <h1 className="text-2xl font-bold text-neutral-900">User Management</h1>
          <p className="text-neutral-500 mt-1">
            Manage staff accounts and permissions.
          </p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Invite User
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Select
          value={roleFilter}
          onValueChange={(value) => setRoleFilter(value as RoleFilter)}
          options={[
            { value: 'all', label: 'All roles' },
            { value: 'admin', label: 'Admin' },
            { value: 'manager', label: 'Manager' },
          ]}
          className="w-40"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-neutral-900">{mockUsers.length}</p>
          <p className="text-sm text-neutral-500">Total Users</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-success-600">
            {mockUsers.filter((u) => u.status === 'active').length}
          </p>
          <p className="text-sm text-neutral-500">Active</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-warning-600">
            {mockUsers.filter((u) => u.status === 'invited').length}
          </p>
          <p className="text-sm text-neutral-500">Pending Invite</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-danger-600">
            {mockUsers.filter((u) => u.status === 'suspended').length}
          </p>
          <p className="text-sm text-neutral-500">Suspended</p>
        </div>
      </div>

      {/* Users table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-500">
                  User
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-500">
                  Role
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-500">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-500">
                  Last Active
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-500">
                  Created
                </th>
                <th className="text-right py-3 px-4 text-sm font-medium text-neutral-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-neutral-100 hover:bg-neutral-50"
                >
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-brand-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-brand-700">
                          {user.firstName[0]}{user.lastName[0]}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-neutral-900">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-neutral-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {getRoleBadge(user.role)}
                  </td>
                  <td className="py-4 px-4">
                    {getStatusBadge(user.status)}
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-neutral-600">{user.lastActive}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-neutral-600">{user.createdAt}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="relative flex justify-end">
                      <button
                        onClick={() => setIsActionsOpen(isActionsOpen === user.id ? null : user.id)}
                        className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="h-4 w-4 text-neutral-500" />
                      </button>

                      {isActionsOpen === user.id && (
                        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-neutral-200 rounded-lg shadow-lg z-10">
                          <div className="py-1">
                            <button
                              onClick={() => setSelectedUser(user)}
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                            >
                              <Edit className="h-4 w-4" />
                              Edit User
                            </button>
                            <button
                              onClick={() => handleResetPassword(user)}
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                            >
                              <Key className="h-4 w-4" />
                              Reset Password
                            </button>
                            {user.status === 'invited' && (
                              <button
                                onClick={() => handleResendInvite(user)}
                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                              >
                                <Mail className="h-4 w-4" />
                                Resend Invite
                              </button>
                            )}
                            <div className="border-t border-neutral-100 my-1" />
                            {user.status !== 'suspended' ? (
                              <button
                                onClick={() => handleSuspendUser(user)}
                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-warning-600 hover:bg-warning-50"
                              >
                                <XCircle className="h-4 w-4" />
                                Suspend User
                              </button>
                            ) : (
                              <button
                                onClick={() => toast.success('User reactivated.')}
                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-success-600 hover:bg-success-50"
                              >
                                <CheckCircle className="h-4 w-4" />
                                Reactivate User
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteUser(user)}
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger-600 hover:bg-danger-50"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete User
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="py-12 text-center">
            <UserCog className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
            <p className="text-neutral-500">No users found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Role permissions info */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="h-5 w-5 text-neutral-400" />
          <h3 className="font-semibold text-neutral-900">Role Permissions</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-neutral-200">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="danger" size="sm">Admin</Badge>
            </div>
            <p className="text-sm text-neutral-600">
              Full system access. Can manage users, configure settings, view audit logs, and access all client data.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-neutral-200">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="info" size="sm">Manager</Badge>
            </div>
            <p className="text-sm text-neutral-600">
              Client management access. Can manage assigned clients, handle tickets, upload documents, and view analytics.
            </p>
          </div>
        </div>
      </div>

      {/* Create user modal */}
      <Modal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        title="Invite New User"
      >
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Jane"
              value={newUser.firstName}
              onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              placeholder="Doe"
              value={newUser.lastName}
              onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
            />
          </div>
          <Input
            label="Email Address"
            type="email"
            placeholder="jane.doe@veltora.io"
            leftIcon={<Mail className="h-4 w-4" />}
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
          <Select
            label="Role"
            value={newUser.role}
            onValueChange={(value) => setNewUser({ ...newUser, role: value as UserRole })}
            options={[
              { value: 'manager', label: 'Manager' },
              { value: 'admin', label: 'Admin' },
            ]}
          />

          <div className="bg-brand-50 rounded-lg p-4">
            <p className="text-sm text-brand-700">
              An email invitation will be sent to the user with instructions to set up their account.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateUser}>
              Send Invitation
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit user modal */}
      <Modal
        open={!!selectedUser}
        onOpenChange={(open) => !open && setSelectedUser(null)}
        title="Edit User"
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="First Name"
                defaultValue={selectedUser.firstName}
              />
              <Input
                label="Last Name"
                defaultValue={selectedUser.lastName}
              />
            </div>
            <Input
              label="Email Address"
              type="email"
              leftIcon={<Mail className="h-4 w-4" />}
              defaultValue={selectedUser.email}
            />
            <Select
              label="Role"
              value={selectedUser.role}
              onValueChange={() => {}}
              options={[
                { value: 'manager', label: 'Manager' },
                { value: 'admin', label: 'Admin' },
              ]}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={() => setSelectedUser(null)}>
                Cancel
              </Button>
              <Button onClick={() => {
                toast.success('User updated successfully.')
                setSelectedUser(null)
              }}>
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
