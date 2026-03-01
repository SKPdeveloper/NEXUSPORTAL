import { Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { cn, formatRelativeTime } from '@/lib/utils'
import { Button, Badge, TicketStatusBadge, TicketPriorityBadge, ParallaxHero, heroBackgrounds } from '@/components/ui'
import {
  Plus,
  ArrowRight,
  ArrowUpRight,
  FileText,
  FolderKanban,
  Ticket,
  Users,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  UserPlus,
  Sparkles,
  Activity,
  Zap,
  Calendar,
  Bell,
  Star,
  Target,
  Award,
  ChevronRight,
  Sun,
  Moon,
  Sunrise,
  Loader2,
} from 'lucide-react'
import { useTicketStore } from '@/stores/ticketStore'
import { useBalanceStore, formatCurrency } from '@/stores/balanceStore'
import { useProjectStore } from '@/stores/projectStore'
import { useDocumentStore } from '@/stores/documentStore'

// Hook for animated numbers
function useCountUp(end: number, duration: number = 1500, start: number = 0) {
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

// Greeting based on time of day
function getGreeting(): { text: string; icon: React.ElementType } {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return { text: 'Good morning', icon: Sunrise }
  if (hour >= 12 && hour < 18) return { text: 'Good afternoon', icon: Sun }
  return { text: 'Good evening', icon: Moon }
}

// Mock activity data
const recentActivity = [
  { id: 1, type: 'ticket', action: 'New ticket created', user: 'Sarah M.', time: '2 min ago', icon: Ticket },
  { id: 2, type: 'document', action: 'Document uploaded', user: 'Alex K.', time: '15 min ago', icon: FileText },
  { id: 3, type: 'project', action: 'Milestone completed', user: 'Team', time: '1 hour ago', icon: Target },
  { id: 4, type: 'ticket', action: 'Ticket resolved', user: 'John D.', time: '2 hours ago', icon: CheckCircle },
]

export function DashboardPage() {
  const { user } = useAuthStore()
  const { tickets, fetchTickets, isLoading: ticketsLoading } = useTicketStore()
  const { balance, totalDeposited, totalSpent, fetchBalance, isLoading: balanceLoading } = useBalanceStore()
  const { projects, fetchProjects, isLoading: projectsLoading } = useProjectStore()
  const { documents, fetchDocuments, isLoading: documentsLoading } = useDocumentStore()
  const greeting = getGreeting()
  const GreetingIcon = greeting.icon

  const isManager = user?.role === 'manager' || user?.role === 'admin'
  const isAdmin = user?.role === 'admin'

  // Load data on mount
  useEffect(() => {
    fetchTickets()
    fetchBalance()
    fetchProjects()
    fetchDocuments()
  }, [])

  const isLoading = ticketsLoading || balanceLoading || projectsLoading || documentsLoading

  // Client balance - using data from API
  const clientBalance = !isManager ? {
    clientId: user?.id || '',
    totalDeposits: totalDeposited,
    totalUsed: totalSpent,
    totalReserved: 0,
    available: balance,
  } : null

  // Get data based on role - tickets are already filtered by the API based on role
  const allTickets = tickets

  const hasActionRequired = tickets.some(
    (t) => t.status === 'awaiting_client' || (isManager && t.status === 'open')
  )

  // Manager statistics
  const managerStats = {
    openTickets: allTickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length,
    awaitingClient: allTickets.filter((t) => t.status === 'awaiting_client').length,
    resolvedToday: allTickets.filter((t) => t.resolvedAt && new Date(t.resolvedAt).toDateString() === new Date().toDateString()).length,
    activeProjects: projects.filter((p) => p.status === 'active').length,
    totalClients: 0, // буде завантажено окремо якщо потрібно
  }

  // Client stats
  const clientStats = {
    openTickets: tickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed').length,
    totalDocuments: documents.length,
    activeProjects: projects.filter((p) => p.status === 'active').length,
  }

  // Show loader while data is loading
  if (isLoading && tickets.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
          <p className="text-neutral-500">Loading data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero Header with Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.dashboard}
        className="rounded-3xl"
        minHeight="280px"
      >
        <div className="p-8 lg:p-10 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <GreetingIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-brand-100 text-sm font-medium">{greeting.text}</p>
                <h1 className="text-2xl lg:text-3xl font-bold">
                  {isManager ? 'Welcome back!' : `${user?.firstName}!`}
                </h1>
              </div>
            </div>
            <p className="text-brand-100 max-w-xl">
              {isManager
                ? "Here's your overview of activity and support metrics for today."
                : "Here's what's happening with your account. Let us know if you need anything!"}
            </p>

            {/* Quick stats in header */}
            {!isManager && (
              <div className="flex flex-wrap items-center gap-6 mt-6">
                {clientBalance && (
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
                    <span className="text-white font-bold">{formatCurrency(clientBalance.available)}</span>
                    <span className="text-white/60 text-sm">balance</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-success-400 animate-pulse" />
                  <span className="text-white/80 text-sm">{clientStats.openTickets} open tickets</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-white/60" />
                  <span className="text-white/80 text-sm">{clientStats.totalDocuments} documents</span>
                </div>
                <div className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4 text-white/60" />
                  <span className="text-white/80 text-sm">{clientStats.activeProjects} active projects</span>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            {isManager ? (
              <>
                <Link to="/clients/invite">
                  <Button
                    variant="outline"
                    leftIcon={<UserPlus className="h-4 w-4" />}
                    className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto"
                  >
                    Invite client
                  </Button>
                </Link>
                <Link to="/tickets">
                  <Button
                    leftIcon={<Ticket className="h-4 w-4" />}
                    className="bg-white text-brand-600 hover:bg-brand-50 shadow-lg w-full sm:w-auto"
                  >
                    Ticket queue
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/tickets/new">
                <Button
                  leftIcon={<Plus className="h-4 w-4" />}
                  className="bg-white text-brand-600 hover:bg-brand-50 shadow-lg"
                >
                  New support ticket
                </Button>
              </Link>
            )}
          </div>
        </div>

          {/* Today's date */}
          <div className="absolute top-6 right-6 hidden lg:flex items-center gap-2 text-white/60 text-sm">
            <Calendar className="h-4 w-4" />
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </ParallaxHero>

      {/* Manager Stats Row */}
      {isManager && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            icon={AlertTriangle}
            value={managerStats.openTickets}
            label="Open tickets"
            trend="+2 today"
            trendUp={false}
            gradient="from-warning-500 to-amber-500"
            bgGradient="from-warning-50 to-amber-50"
            borderColor="border-warning-200"
          />
          <StatCard
            icon={Clock}
            value={managerStats.awaitingClient}
            label="Awaiting response"
            trend="3 urgent"
            gradient="from-info-500 to-cyan-500"
            bgGradient="from-info-50 to-cyan-50"
            borderColor="border-info-200"
          />
          <StatCard
            icon={CheckCircle}
            value={managerStats.resolvedToday}
            label="Resolved today"
            trend="+15% vs avg"
            trendUp={true}
            gradient="from-success-500 to-emerald-500"
            bgGradient="from-success-50 to-emerald-50"
            borderColor="border-success-200"
          />
          <StatCard
            icon={FolderKanban}
            value={managerStats.activeProjects}
            label="Active projects"
            trend="On track"
            trendUp={true}
            gradient="from-brand-500 to-brand-600"
            bgGradient="from-brand-50 to-orange-50"
            borderColor="border-brand-200"
          />
          <StatCard
            icon={Users}
            value={managerStats.totalClients}
            label="Total clients"
            trend="+1 this week"
            trendUp={true}
            gradient="from-purple-500 to-violet-500"
            bgGradient="from-purple-50 to-violet-50"
            borderColor="border-purple-200"
          />
        </div>
      )}

      {/* Client Balance Summary */}
      {!isManager && clientBalance && (
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium mb-1">Available Balance</p>
              <p className="text-4xl font-bold">{formatCurrency(clientBalance.available)}</p>
              <div className="flex gap-4 mt-4 text-sm">
                <div>
                  <span className="text-green-200">Total Deposited:</span>
                  <span className="ml-2 font-semibold">{formatCurrency(clientBalance.totalDeposits)}</span>
                </div>
                <div>
                  <span className="text-green-200">Used:</span>
                  <span className="ml-2 font-semibold">{formatCurrency(clientBalance.totalUsed)}</span>
                </div>
                {clientBalance.totalReserved > 0 && (
                  <div>
                    <span className="text-green-200">Reserved:</span>
                    <span className="ml-2 font-semibold">{formatCurrency(clientBalance.totalReserved)}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Link to="/orders">
                <Button
                  size="sm"
                  className="bg-white/20 hover:bg-white/30 border-white/30 text-white"
                  variant="outline"
                >
                  Purchase More
                </Button>
              </Link>
              <Link to="/projects">
                <Button
                  size="sm"
                  className="bg-white text-green-600 hover:bg-green-50"
                >
                  Start Project
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Needs attention - Large cell */}
        <div className="lg:col-span-2">
          <div
            className={cn(
              'bg-white rounded-2xl border p-6 shadow-sm transition-all duration-300 hover:shadow-lg',
              hasActionRequired
                ? 'border-warning-300 bg-gradient-to-br from-warning-50/50 to-white'
                : 'border-neutral-200'
            )}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {hasActionRequired && (
                  <div className="h-10 w-10 bg-gradient-to-br from-warning-500 to-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-warning-500/25">
                    <Bell className="h-5 w-5 text-white" />
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">
                    {isManager ? 'Needs attention' : 'Needs your response'}
                  </h2>
                  {hasActionRequired && (
                    <p className="text-sm text-warning-600">Action required on these items</p>
                  )}
                </div>
              </div>
              <Link to="/tickets">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  All tickets
                </Button>
              </Link>
            </div>

            {tickets.filter((t) =>
              isManager
                ? t.status === 'open' || t.status === 'in_progress'
                : t.status === 'awaiting_client'
            ).length > 0 ? (
              <div className="space-y-3">
                {tickets
                  .filter((t) =>
                    isManager
                      ? t.status === 'open' || t.status === 'in_progress'
                      : t.status === 'awaiting_client'
                  )
                  .slice(0, 3)
                  .map((ticket, index) => {
                    return (
                      <Link
                        key={ticket.id}
                        to={`/tickets/${ticket.id}`}
                        className="group flex items-center justify-between p-4 bg-white rounded-xl border border-neutral-200 hover:border-brand-300 hover:shadow-md transition-all duration-300"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-xl flex items-center justify-center group-hover:from-brand-100 group-hover:to-brand-200 transition-colors">
                            <Ticket className="h-5 w-5 text-neutral-500 group-hover:text-brand-600 transition-colors" />
                          </div>
                          <div>
                            <p className="font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors">
                              {ticket.subject}
                            </p>
                            <p className="text-sm text-neutral-500">
                              {ticket.number}
                              {isManager && ticket.clientName && ` · ${ticket.clientName}`}
                              {' · '}
                              {formatRelativeTime(ticket.updatedAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <TicketPriorityBadge priority={ticket.priority} />
                          <TicketStatusBadge status={ticket.status} />
                          <ChevronRight className="h-5 w-5 text-neutral-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
                        </div>
                      </Link>
                    )
                  })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="h-16 w-16 bg-gradient-to-br from-success-100 to-success-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-success-600" />
                </div>
                <p className="font-semibold text-neutral-900 mb-1">All under control</p>
                <p className="text-sm text-neutral-500">No tickets require your attention</p>
              </div>
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-brand-500" />
              <h2 className="text-lg font-bold text-neutral-900">Recent Activity</h2>
            </div>
            <div className="h-2 w-2 rounded-full bg-success-500 animate-pulse" />
          </div>

          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={cn(
                  "h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0",
                  activity.type === 'ticket' && "bg-brand-100",
                  activity.type === 'document' && "bg-blue-100",
                  activity.type === 'project' && "bg-purple-100",
                )}>
                  <activity.icon className={cn(
                    "h-4 w-4",
                    activity.type === 'ticket' && "text-brand-600",
                    activity.type === 'document' && "text-blue-600",
                    activity.type === 'project' && "text-purple-600",
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900">{activity.action}</p>
                  <p className="text-xs text-neutral-500">{activity.user} · {activity.time}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-100">
            <button className="text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
              View all activity
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Zap className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-bold text-neutral-900">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {!isManager && (
              <Link to="/tickets/new" className="col-span-2">
                <QuickActionButton
                  icon={Plus}
                  label="New Ticket"
                  description="Get support"
                  gradient="from-brand-500 to-brand-600"
                  primary
                />
              </Link>
            )}
            <Link to="/documents">
              <QuickActionButton
                icon={FileText}
                label="Documents"
                description={isManager ? 'Manage files' : 'View files'}
              />
            </Link>
            <Link to="/projects">
              <QuickActionButton
                icon={FolderKanban}
                label="Projects"
                description={isManager ? 'Track progress' : 'My projects'}
              />
            </Link>
            {isManager && (
              <>
                <Link to="/clients">
                  <QuickActionButton
                    icon={Users}
                    label="Clients"
                    description="Manage clients"
                  />
                </Link>
                <Link to="/analytics">
                  <QuickActionButton
                    icon={BarChart3}
                    label="Analytics"
                    description="View reports"
                  />
                </Link>
              </>
            )}
            <Link to="/kb">
              <QuickActionButton
                icon={Sparkles}
                label="Knowledge"
                description="Help articles"
              />
            </Link>
          </div>
        </div>

        {/* Recent Tickets */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Ticket className="h-5 w-5 text-brand-500" />
              <h2 className="text-lg font-bold text-neutral-900">
                {isManager ? 'Recent Tickets' : 'My Tickets'}
              </h2>
            </div>
            <Link to="/tickets" className="text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
              View all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          {tickets.length > 0 ? (
            <div className="space-y-3">
              {tickets.slice(0, 4).map((ticket, index) => (
                <Link
                  key={ticket.id}
                  to={`/tickets/${ticket.id}`}
                  className="group block p-3 rounded-xl hover:bg-neutral-50 transition-all border border-transparent hover:border-neutral-200"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-neutral-900 truncate group-hover:text-brand-600 transition-colors">
                      {ticket.subject}
                    </span>
                    <TicketPriorityBadge priority={ticket.priority} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <span>{ticket.number}</span>
                    <TicketStatusBadge status={ticket.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="h-12 w-12 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Ticket className="h-6 w-6 text-neutral-400" />
              </div>
              <p className="text-sm text-neutral-500">No tickets yet</p>
            </div>
          )}
        </div>

        {/* Recent Documents */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              <h2 className="text-lg font-bold text-neutral-900">
                {isManager ? 'Recent Documents' : 'My Documents'}
              </h2>
            </div>
            <Link to="/documents" className="text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
              View all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          {documents.length > 0 ? (
            <div className="space-y-3">
              {documents.slice(0, 3).map((doc, index) => {
                return (
                  <Link
                    key={doc.id}
                    to={`/documents/${doc.id}`}
                    className="group flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-all border border-transparent hover:border-neutral-200"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="h-10 w-10 bg-gradient-to-br from-red-100 to-red-200 rounded-xl flex items-center justify-center group-hover:from-red-200 group-hover:to-red-300 transition-colors">
                      <FileText className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate group-hover:text-brand-600 transition-colors">
                        {doc.title}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {doc.uploadedByName} · {formatRelativeTime(doc.createdAt)}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="h-12 w-12 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <FileText className="h-6 w-6 text-neutral-400" />
              </div>
              <p className="text-sm text-neutral-500">No documents yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Active Projects - Full Width */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-purple-500" />
            <h2 className="text-lg font-bold text-neutral-900">
              {isManager ? 'Active Projects' : 'My Projects'}
            </h2>
          </div>
          <Link to="/projects" className="text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
            View all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        {projects.filter((p) => p.status === 'active').length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects
              .filter((p) => p.status === 'active')
              .slice(0, 3)
              .map((project, index) => {
                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isManager={isManager}
                    index={index}
                  />
                )
              })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="h-16 w-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderKanban className="h-8 w-8 text-neutral-400" />
            </div>
            <p className="font-medium text-neutral-900 mb-1">No active projects</p>
            <p className="text-sm text-neutral-500">Projects will appear here when started</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Stat Card Component
interface StatCardProps {
  icon: React.ElementType
  value: number
  label: string
  trend?: string
  trendUp?: boolean
  gradient: string
  bgGradient: string
  borderColor: string
}

function StatCard({ icon: Icon, value, label, trend, trendUp, gradient, bgGradient, borderColor }: StatCardProps) {
  const { count, ref } = useCountUp(value)

  return (
    <div
      ref={ref}
      className={cn(
        "group bg-gradient-to-br rounded-2xl p-5 border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-default",
        bgGradient,
        borderColor
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn(
          "h-11 w-11 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform",
          gradient
        )}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        {trend && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            trendUp === true && "bg-success-100 text-success-700",
            trendUp === false && "bg-warning-100 text-warning-700",
            trendUp === undefined && "bg-neutral-100 text-neutral-600"
          )}>
            {trendUp === true && <TrendingUp className="h-3 w-3" />}
            {trendUp === false && <TrendingDown className="h-3 w-3" />}
            {trend}
          </div>
        )}
      </div>
      <p className="text-3xl font-bold text-neutral-900 mb-1">{count}</p>
      <p className="text-sm text-neutral-600">{label}</p>
    </div>
  )
}

// Quick Action Button
interface QuickActionButtonProps {
  icon: React.ElementType
  label: string
  description: string
  gradient?: string
  primary?: boolean
}

function QuickActionButton({ icon: Icon, label, description, gradient, primary }: QuickActionButtonProps) {
  return (
    <div className={cn(
      "group p-4 rounded-xl border transition-all duration-300 hover:-translate-y-1",
      primary
        ? `bg-gradient-to-br ${gradient} text-white border-transparent shadow-lg hover:shadow-xl`
        : "bg-white border-neutral-200 hover:border-brand-300 hover:shadow-md"
    )}>
      <div className={cn(
        "h-10 w-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform",
        primary ? "bg-white/20" : "bg-neutral-100 group-hover:bg-brand-100"
      )}>
        <Icon className={cn(
          "h-5 w-5",
          primary ? "text-white" : "text-neutral-600 group-hover:text-brand-600"
        )} />
      </div>
      <p className={cn(
        "font-semibold text-sm mb-0.5",
        primary ? "text-white" : "text-neutral-900"
      )}>{label}</p>
      <p className={cn(
        "text-xs",
        primary ? "text-white/70" : "text-neutral-500"
      )}>{description}</p>
    </div>
  )
}

// Project Card
import type { Project } from '@/stores/projectStore'

interface ProjectCardProps {
  project: Project
  isManager: boolean
  index: number
}

function ProjectCard({ project, isManager, index }: ProjectCardProps) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="group block p-5 bg-gradient-to-br from-neutral-50 to-white rounded-xl border border-neutral-200 hover:border-brand-300 hover:shadow-lg transition-all duration-300"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center group-hover:from-purple-200 group-hover:to-purple-300 transition-colors">
            <FolderKanban className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <span className="font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors">
              {project.name}
            </span>
            {isManager && project.clientName && (
              <p className="text-xs text-neutral-500">{project.clientName}</p>
            )}
          </div>
        </div>
        <Badge variant="success">Active</Badge>
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-neutral-600 mb-2">
          <span>Progress</span>
          <span className="font-semibold">{project.progress}%</span>
        </div>
        <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-brand-600 rounded-full transition-all duration-500 group-hover:from-brand-600 group-hover:to-brand-700"
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      {/* Milestones preview */}
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span className="flex items-center gap-1">
          <Target className="h-3 w-3" />
          {project.milestones?.filter(m => m.status === 'completed').length || 0} / {project.milestones?.length || 0} milestones
        </span>
        <ChevronRight className="h-4 w-4 text-neutral-400 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  )
}
