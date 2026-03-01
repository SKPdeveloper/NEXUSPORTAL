import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { cn, formatRelativeTime } from '@/lib/utils'
import {
  Button,
  Input,
  Badge,
  Avatar,
  TicketStatusBadge,
  TicketPriorityBadge,
  EmptyTicketsClient,
  EmptyTicketsManager,
  Drawer,
  ParallaxHero,
  heroBackgrounds,
} from '@/components/ui'
import {
  Plus,
  Search,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  Inbox,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Filter,
  SortDesc,
  ChevronRight,
  Ticket,
  Zap,
  Users,
  Calendar,
  Tag,
  User,
  ExternalLink,
  MoreHorizontal,
  Star,
  Flame,
  Activity,
} from 'lucide-react'
import { useTicketStore } from '@/stores/ticketStore'
import type { TicketStatus, TicketPriority } from '@/types'

type StatusFilter = 'all' | TicketStatus

// Hook for number animation
function useCountUp(end: number, duration: number = 1000, start: number = 0) {
  const [count, setCount] = useState(start)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.3 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) return

    const startTime = Date.now()
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeOut = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(start + (end - start) * easeOut))

      if (progress >= 1) {
        clearInterval(timer)
        setCount(end)
      }
    }, 16)

    return () => clearInterval(timer)
  }, [isVisible, end, duration, start])

  return { count, ref }
}

const statusFilters: { value: StatusFilter; label: string; icon: React.ElementType; gradient: string }[] = [
  { value: 'all', label: 'All Tickets', icon: Inbox, gradient: 'from-neutral-500 to-neutral-600' },
  { value: 'open', label: 'Open', icon: AlertCircle, gradient: 'from-red-500 to-rose-600' },
  { value: 'in_progress', label: 'In Progress', icon: TrendingUp, gradient: 'from-blue-500 to-cyan-600' },
  { value: 'awaiting_client', label: 'Awaiting', icon: Clock, gradient: 'from-amber-500 to-orange-600' },
  { value: 'resolved', label: 'Resolved', icon: CheckCircle, gradient: 'from-green-500 to-emerald-600' },
]

const priorityConfig: Record<TicketPriority, { icon: React.ElementType; color: string; bg: string }> = {
  urgent: { icon: Flame, color: 'text-red-600', bg: 'bg-red-100' },
  high: { icon: Zap, color: 'text-amber-600', bg: 'bg-amber-100' },
  normal: { icon: Activity, color: 'text-blue-600', bg: 'bg-blue-100' },
  low: { icon: Clock, color: 'text-neutral-500', bg: 'bg-neutral-100' },
}

export function TicketsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { tickets, fetchTickets, getTicketsByClientId, getAllTickets, isLoading } = useTicketStore()

  // Fetch tickets on mount
  useEffect(() => {
    fetchTickets()
  }, [])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'date' | 'priority'>('date')

  const isManager = user?.role === 'manager' || user?.role === 'admin'

  // Get tickets based on role
  const allTickets = isManager ? getAllTickets() : getTicketsByClientId(user?.id || '')

  const filteredTickets = allTickets
    .filter((ticket) => {
      if (statusFilter !== 'all' && ticket.status !== statusFilter) return false
      if (
        searchQuery &&
        !ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !ticket.number.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })

  const selectedTicket = selectedTicketId
    ? allTickets.find((t) => t.id === selectedTicketId)
    : null

  // Statistics
  const stats = {
    total: allTickets.length,
    open: allTickets.filter((t) => t.status === 'open').length,
    inProgress: allTickets.filter((t) => t.status === 'in_progress').length,
    awaiting: allTickets.filter((t) => t.status === 'awaiting_client').length,
    resolved: allTickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length,
  }

  const handleNewTicket = () => {
    navigate('/tickets/new')
  }

  return (
    <div className="space-y-6">
      {/* Hero Header with Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.tickets}
        overlayGradient="from-brand-600/90 via-brand-700/85 to-brand-800/90"
        className="rounded-3xl"
        minHeight="auto"
      >
        <div className="p-8 lg:p-10 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Ticket className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-brand-200 text-sm font-medium">
                    {isManager ? 'Customer Support' : 'Support Center'}
                  </p>
                  <h1 className="text-2xl lg:text-3xl font-bold">
                    {isManager ? 'Ticket Queue' : 'My Tickets'}
                  </h1>
                </div>
              </div>
              <p className="text-brand-100 max-w-lg">
                {isManager
                  ? 'Manage client requests, track SLAs, and deliver exceptional support experiences.'
                  : 'Track your support requests and get help from our team. We typically respond within 3 hours.'}
              </p>
            </div>

            {!isManager && (
              <Button
                onClick={handleNewTicket}
                size="lg"
                className="bg-white text-brand-600 hover:bg-brand-50 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
                leftIcon={<Plus className="h-5 w-5" />}
              >
                New Ticket
              </Button>
            )}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <StatCard value={stats.total} label="Total tickets" icon={Inbox} />
            <StatCard value={stats.open + stats.inProgress} label="Active" icon={Activity} highlight />
            <StatCard value={stats.awaiting} label="Awaiting response" icon={Clock} />
            <StatCard value={stats.resolved} label="Resolved" icon={CheckCircle} />
          </div>
        </div>
      </ParallaxHero>

      {/* Filters Row */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400 group-focus-within:text-brand-500 transition-colors" />
          <input
            type="text"
            placeholder="Search by subject or ticket number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-neutral-200 rounded-xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all outline-none text-neutral-900 placeholder:text-neutral-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              ×
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy(sortBy === 'date' ? 'priority' : 'date')}
            className="flex items-center gap-2 px-4 py-3 bg-white border-2 border-neutral-200 rounded-xl hover:border-brand-300 transition-all text-neutral-600"
          >
            <SortDesc className="h-4 w-4" />
            <span className="text-sm font-medium">
              {sortBy === 'date' ? 'By Date' : 'By Priority'}
            </span>
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {statusFilters.map((filter) => {
          const Icon = filter.icon
          const isActive = statusFilter === filter.value
          const count =
            filter.value === 'all'
              ? stats.total
              : filter.value === 'open'
                ? stats.open
                : filter.value === 'in_progress'
                  ? stats.inProgress
                  : filter.value === 'awaiting_client'
                    ? stats.awaiting
                    : stats.resolved

          return (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={cn(
                'group flex items-center gap-2 px-5 py-3 rounded-xl font-medium whitespace-nowrap transition-all border-2',
                isActive
                  ? 'bg-gradient-to-r text-white border-transparent shadow-lg hover:shadow-xl'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-300 hover:bg-brand-50'
              )}
              style={isActive ? { backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` } : {}}
            >
              <div className={cn(
                "h-8 w-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110",
                isActive ? "bg-white/20" : "bg-neutral-100 group-hover:bg-brand-100"
              )}>
                <Icon className={cn("h-4 w-4", isActive ? "text-white" : "text-neutral-500 group-hover:text-brand-600")} />
              </div>
              <span>{filter.label}</span>
              <span
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold',
                  isActive ? 'bg-white/20' : 'bg-neutral-100'
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Tickets List */}
      {filteredTickets.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-dashed border-neutral-200 p-12">
          {isManager ? (
            <EmptyTicketsManager />
          ) : (
            <EmptyTicketsClient onAction={handleNewTicket} />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Results count */}
          <div className="flex items-center justify-between px-1">
            <p className="text-sm text-neutral-500">
              Showing <span className="font-semibold text-neutral-900">{filteredTickets.length}</span> tickets
            </p>
          </div>

          {/* Tickets Grid */}
          <div className="grid gap-4">
            {filteredTickets.map((ticket, index) => {
              const PriorityIcon = priorityConfig[ticket.priority].icon

              return (
                <div
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={cn(
                    'group relative bg-white rounded-2xl border-2 p-6 cursor-pointer transition-all duration-300',
                    'hover:border-brand-300 hover:shadow-xl hover:shadow-brand-500/5 hover:-translate-y-0.5',
                    'active:scale-[0.995]',
                    ticket.status === 'awaiting_client' && 'border-warning-200 bg-gradient-to-r from-warning-50/50 to-white'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Priority indicator line */}
                  <div className={cn(
                    "absolute left-0 top-4 bottom-4 w-1 rounded-r-full transition-all",
                    ticket.priority === 'urgent' && "bg-gradient-to-b from-red-500 to-rose-500",
                    ticket.priority === 'high' && "bg-gradient-to-b from-amber-500 to-orange-500",
                    ticket.priority === 'normal' && "bg-gradient-to-b from-blue-500 to-cyan-500",
                    ticket.priority === 'low' && "bg-neutral-300"
                  )} />

                  <div className="flex items-start gap-5 pl-3">
                    {/* Icon */}
                    <div
                      className={cn(
                        'h-14 w-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-all group-hover:scale-110 group-hover:shadow-lg',
                        priorityConfig[ticket.priority].bg
                      )}
                    >
                      <PriorityIcon className={cn('h-6 w-6', priorityConfig[ticket.priority].color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded">
                              {ticket.number}
                            </span>
                            {ticket.priority === 'urgent' && (
                              <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                                <Flame className="h-3 w-3" />
                                Urgent
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors">
                            {ticket.subject}
                          </h3>
                          {isManager && ticket.clientName && (
                            <p className="text-sm text-neutral-500 mt-1 flex items-center gap-2">
                              <User className="h-4 w-4" />
                              {ticket.clientName}
                              {ticket.companyName && (
                                <span className="text-neutral-400">· {ticket.companyName}</span>
                              )}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <TicketStatusBadge status={ticket.status} />
                        </div>
                      </div>

                      {/* Description preview */}
                      <p className="text-sm text-neutral-500 line-clamp-1 mb-4">
                        {ticket.description}
                      </p>

                      {/* Meta */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-neutral-500">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />
                            {formatRelativeTime(ticket.updatedAt)}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Tag className="h-4 w-4" />
                            {ticket.category}
                          </span>

                          {ticket.assignedToName && (
                            <span className="flex items-center gap-1.5">
                              <Avatar name={ticket.assignedToName} size="xs" />
                              <span className="hidden sm:inline">{ticket.assignedToName.split(' ')[0]}</span>
                            </span>
                          )}
                        </div>

                        {/* Arrow */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-brand-500 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                            View details
                          </span>
                          <ChevronRight className="h-5 w-5 text-neutral-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Ticket detail drawer */}
      <Drawer
        open={!!selectedTicket}
        onOpenChange={() => setSelectedTicketId(null)}
        title={selectedTicket?.number}
        description={selectedTicket?.subject}
        size="lg"
      >
        {selectedTicket && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className={cn(
                "h-14 w-14 rounded-xl flex items-center justify-center",
                priorityConfig[selectedTicket.priority].bg
              )}>
                {(() => {
                  const PriorityIcon = priorityConfig[selectedTicket.priority].icon
                  return <PriorityIcon className={cn("h-7 w-7", priorityConfig[selectedTicket.priority].color)} />
                })()}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-neutral-900">{selectedTicket.subject}</h3>
                <p className="text-neutral-500 text-sm">{selectedTicket.number}</p>
              </div>
            </div>

            {/* Status badges */}
            <div className="flex flex-wrap gap-2">
              <TicketStatusBadge status={selectedTicket.status} />
              <TicketPriorityBadge priority={selectedTicket.priority} />
              <Badge variant="neutral" className="flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {selectedTicket.category}
              </Badge>
            </div>

            {/* Description */}
            <div className="bg-gradient-to-br from-neutral-50 to-white rounded-xl p-5 border border-neutral-100">
              <p className="text-sm text-neutral-500 mb-2 font-medium">Description</p>
              <p className="text-neutral-700 leading-relaxed">
                {selectedTicket.description}
              </p>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4">
              <DetailCard
                icon={Calendar}
                label="Created"
                value={formatRelativeTime(selectedTicket.createdAt)}
              />
              <DetailCard
                icon={Clock}
                label="Last Updated"
                value={formatRelativeTime(selectedTicket.updatedAt)}
              />
              <DetailCard
                icon={User}
                label="Assigned to"
                value={selectedTicket.assignedToName || 'Unassigned'}
              />
              <DetailCard
                icon={Tag}
                label="Category"
                value={selectedTicket.category}
              />
            </div>

            {/* Client info (for managers) */}
            {isManager && selectedTicket.clientName && (
              <div className="bg-gradient-to-br from-brand-50 to-white rounded-xl p-5 border border-brand-100">
                <p className="text-sm text-brand-600 mb-3 font-medium">Client Information</p>
                <div className="flex items-center gap-3">
                  <Avatar name={selectedTicket.clientName} size="lg" />
                  <div>
                    <p className="font-semibold text-neutral-900">{selectedTicket.clientName}</p>
                    <p className="text-sm text-neutral-500">{selectedTicket.clientEmail}</p>
                    {selectedTicket.companyName && <p className="text-sm text-neutral-500">{selectedTicket.companyName}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Action */}
            <Link to={`/tickets/${selectedTicket.id}`}>
              <Button className="w-full" size="lg" rightIcon={<ExternalLink className="h-5 w-5" />}>
                Open Full Ticket View
              </Button>
            </Link>
          </div>
        )}
      </Drawer>
    </div>
  )
}

// Stat Card Component
function StatCard({ value, label, icon: Icon, highlight }: { value: number; label: string; icon: React.ElementType; highlight?: boolean }) {
  const { count, ref } = useCountUp(value)

  return (
    <div
      ref={ref}
      className={cn(
        "relative bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20 transition-all hover:bg-white/20",
        highlight && "ring-2 ring-white/30"
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <Icon className="h-5 w-5 text-white/70" />
        {highlight && (
          <span className="flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
        )}
      </div>
      <p className="text-3xl font-bold">{count}</p>
      <p className="text-brand-200 text-sm">{label}</p>
    </div>
  )
}

// Detail Card Component
function DetailCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 hover:border-brand-200 hover:shadow-md transition-all">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-neutral-400" />
        <p className="text-sm text-neutral-500">{label}</p>
      </div>
      <p className="font-semibold text-neutral-900">{value}</p>
    </div>
  )
}
