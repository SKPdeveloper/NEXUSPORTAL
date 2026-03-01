import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/uiStore'
import { Button, Badge, Input, Textarea, Modal } from '@/components/ui'
import {
  Megaphone,
  Plus,
  Pin,
  Calendar,
  Clock,
  Users,
  Globe,
  Lock,
  Edit,
  Trash2,
  Search,
  Sparkles,
  Bell,
  ArrowRight,
} from 'lucide-react'

interface Announcement {
  id: string
  title: string
  body: string
  visibility: 'public' | 'client' | 'internal'
  isPinned: boolean
  publishedAt: string
  author: {
    name: string
    avatar?: string
  }
  expiresAt?: string
}

const mockAnnouncements: Announcement[] = [
  {
    id: '1',
    title: 'Scheduled Maintenance This Weekend',
    body: 'We will be performing scheduled maintenance on Saturday, March 8th from 2:00 AM to 6:00 AM UTC. The portal may be temporarily unavailable during this time. We apologize for any inconvenience.',
    visibility: 'client',
    isPinned: true,
    publishedAt: '2025-02-28',
    author: { name: 'Admin Smith' },
  },
  {
    id: '2',
    title: 'New Document Sharing Features',
    body: 'We have added new document sharing features, including expiration dates, watermarks, and download confirmations. Check out the Documents section to see these new options.',
    visibility: 'client',
    isPinned: false,
    publishedAt: '2025-02-25',
    author: { name: 'Jane Doe' },
  },
  {
    id: '3',
    title: 'Privacy Policy Update',
    body: 'We have updated our privacy policy to reflect changes in data processing practices. Please review the new policy at your earliest convenience. Changes will take effect on April 1, 2025.',
    visibility: 'public',
    isPinned: false,
    publishedAt: '2025-02-20',
    author: { name: 'Admin Smith' },
  },
  {
    id: '4',
    title: 'Internal: Q1 Meeting Notes',
    body: 'The Q1 review meeting notes are now available on the shared drive. Please review them before the follow-up discussion next week.',
    visibility: 'internal',
    isPinned: false,
    publishedAt: '2025-02-18',
    author: { name: 'Mike Kim' },
  },
  {
    id: '5',
    title: 'Holiday Support Hours',
    body: 'Please note that our support team will have limited availability during the upcoming holidays (March 15-17). Response times may be longer than usual. For urgent matters, please mark your tickets as High Priority.',
    visibility: 'client',
    isPinned: false,
    publishedAt: '2025-02-15',
    author: { name: 'Sarah Lee' },
    expiresAt: '2025-03-17',
  },
]

function getVisibilityIcon(visibility: Announcement['visibility']) {
  switch (visibility) {
    case 'public':
      return <Globe className="h-4 w-4" />
    case 'client':
      return <Users className="h-4 w-4" />
    case 'internal':
      return <Lock className="h-4 w-4" />
  }
}

function getVisibilityBadge(visibility: Announcement['visibility']) {
  switch (visibility) {
    case 'public':
      return <Badge variant="success" size="sm">Public</Badge>
    case 'client':
      return <Badge variant="info" size="sm">Clients</Badge>
    case 'internal':
      return <Badge variant="warning" size="sm">Internal</Badge>
  }
}

export function AnnouncementsPage() {
  const { user } = useAuthStore()
  const isManager = user?.role === 'manager' || user?.role === 'admin'

  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    body: '',
    visibility: 'client' as Announcement['visibility'],
    isPinned: false,
  })

  const filteredAnnouncements = mockAnnouncements.filter((announcement) => {
    const matchesSearch =
      announcement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      announcement.body.toLowerCase().includes(searchQuery.toLowerCase())

    // Filter by visibility based on role
    if (!isManager && announcement.visibility === 'internal') {
      return false
    }

    return matchesSearch
  })

  // Sort: pinned first, then by date
  const sortedAnnouncements = [...filteredAnnouncements].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  })

  const stats = {
    total: mockAnnouncements.length,
    pinned: mockAnnouncements.filter(a => a.isPinned).length,
    thisWeek: mockAnnouncements.filter(a => {
      const date = new Date(a.publishedAt)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return date >= weekAgo
    }).length,
  }

  const handleCreateAnnouncement = () => {
    if (!newAnnouncement.title || !newAnnouncement.body) {
      toast.error('Please fill in all required fields.')
      return
    }
    toast.success('Announcement published.')
    setIsCreateModalOpen(false)
    setNewAnnouncement({ title: '', body: '', visibility: 'client', isPinned: false })
  }

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-rose-500 via-pink-600 to-fuchsia-700 rounded-2xl p-8 text-white">
        <div className="absolute inset-0 bg-grid-white/10" />
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-pink-400/30 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-pink-200" />
              <span className="text-pink-200 text-sm font-medium">
                News & Updates
              </span>
            </div>
            <h1 className="text-3xl font-bold mb-2">Announcements</h1>
            <p className="text-pink-100 max-w-md">
              Important updates and company news
            </p>
          </div>

          {isManager && (
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              size="lg"
              className="bg-white text-pink-600 hover:bg-pink-50 shadow-lg"
              leftIcon={<Plus className="h-5 w-5" />}
            >
              New Announcement
            </Button>
          )}
        </div>

        {/* Quick Stats */}
        <div className="relative grid grid-cols-3 gap-4 mt-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-pink-200" />
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <p className="text-pink-200 text-sm">Total announcements</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-center gap-2">
              <Pin className="h-5 w-5 text-amber-300" />
              <p className="text-3xl font-bold">{stats.pinned}</p>
            </div>
            <p className="text-pink-200 text-sm">Pinned</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-emerald-300" />
              <p className="text-3xl font-bold">{stats.thisWeek}</p>
            </div>
            <p className="text-pink-200 text-sm">This week</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="flex-1 relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
        <input
          type="text"
          placeholder="Search announcements..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border-2 border-neutral-200 rounded-xl focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 transition-all outline-none"
        />
      </div>

      {/* Announcements list */}
      <div className="space-y-4">
        {sortedAnnouncements.map((announcement) => (
          <article
            key={announcement.id}
            className={cn(
              'group bg-white border-2 rounded-2xl p-6 transition-all hover:shadow-lg',
              announcement.isPinned
                ? 'border-pink-300 shadow-pink-500/5'
                : 'border-neutral-200 hover:border-pink-200'
            )}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-start gap-4">
                <div className={cn(
                  'h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0',
                  announcement.isPinned
                    ? 'bg-gradient-to-br from-pink-500 to-fuchsia-500'
                    : 'bg-gradient-to-br from-neutral-100 to-neutral-200'
                )}>
                  <Megaphone className={cn(
                    'h-6 w-6',
                    announcement.isPinned ? 'text-white' : 'text-neutral-500'
                  )} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {announcement.isPinned && (
                      <Pin className="h-4 w-4 text-pink-500" />
                    )}
                    <h2 className="text-lg font-semibold text-neutral-900 group-hover:text-pink-600 transition-colors">
                      {announcement.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(announcement.publishedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                    <span>•</span>
                    <span>{announcement.author.name}</span>
                    {announcement.expiresAt && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-warning-600">
                          <Clock className="h-3.5 w-3.5" />
                          Expires {new Date(announcement.expiresAt).toLocaleDateString('en-US')}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getVisibilityBadge(announcement.visibility)}
                {isManager && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
                      <Edit className="h-4 w-4 text-neutral-400 hover:text-neutral-600" />
                    </button>
                    <button className="p-2 hover:bg-danger-50 rounded-lg transition-colors">
                      <Trash2 className="h-4 w-4 text-neutral-400 hover:text-danger-600" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="pl-16">
              <p className="text-neutral-700 leading-relaxed">
                {announcement.body}
              </p>
            </div>
          </article>
        ))}

        {sortedAnnouncements.length === 0 && (
          <div className="bg-white border-2 border-dashed border-neutral-200 rounded-2xl p-12 text-center">
            <Megaphone className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">
              No Announcements
            </h3>
            <p className="text-neutral-500">
              {searchQuery
                ? 'No announcements found matching your search.'
                : 'Company announcements will appear here.'}
            </p>
          </div>
        )}
      </div>

      {/* Create announcement modal */}
      <Modal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        title="New Announcement"
        size="lg"
      >
        <div className="space-y-5">
          <Input
            label="Title"
            placeholder="What is this announcement about?"
            value={newAnnouncement.title}
            onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
            maxLength={100}
          />

          <Textarea
            label="Content"
            placeholder="Write your announcement here..."
            rows={6}
            value={newAnnouncement.body}
            onChange={(e) => setNewAnnouncement({ ...newAnnouncement, body: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Who can see this?
            </label>
            <div className="flex flex-wrap gap-3">
              {(['public', 'client', 'internal'] as const).map((visibility) => {
                const labels: Record<Announcement['visibility'], string> = {
                  public: 'Public',
                  client: 'Clients',
                  internal: 'Internal',
                }
                return (
                  <button
                    key={visibility}
                    onClick={() => setNewAnnouncement({ ...newAnnouncement, visibility })}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all',
                      newAnnouncement.visibility === visibility
                        ? 'border-pink-500 bg-pink-50 text-pink-700'
                        : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
                    )}
                  >
                    {getVisibilityIcon(visibility)}
                    <span>{labels[visibility]}</span>
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-neutral-500 mt-2">
              {newAnnouncement.visibility === 'public' && 'Visible to everyone, including guests.'}
              {newAnnouncement.visibility === 'client' && 'Visible to authenticated clients and staff.'}
              {newAnnouncement.visibility === 'internal' && 'Visible only to managers and administrators.'}
            </p>
          </div>

          <label className="flex items-center gap-3 cursor-pointer p-3 bg-neutral-50 rounded-xl">
            <input
              type="checkbox"
              checked={newAnnouncement.isPinned}
              onChange={(e) => setNewAnnouncement({ ...newAnnouncement, isPinned: e.target.checked })}
              className="h-5 w-5 rounded border-neutral-300 text-pink-600 focus:ring-pink-500"
            />
            <div>
              <span className="text-sm font-medium text-neutral-900">Pin to top</span>
              <p className="text-xs text-neutral-500">
                Pinned announcements appear first in the list.
              </p>
            </div>
          </label>

          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateAnnouncement} className="bg-gradient-to-r from-pink-500 to-fuchsia-500 hover:from-pink-600 hover:to-fuchsia-600">
              Publish
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
