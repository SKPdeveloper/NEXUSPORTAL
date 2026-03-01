import { useState, useEffect } from 'react'
import { cn, formatRelativeTime } from '@/lib/utils'
import { api } from '@/services/api'
import { Button, Badge, Select, ParallaxHero, heroBackgrounds } from '@/components/ui'
import {
  TrendingUp,
  TrendingDown,
  Users,
  Ticket,
  Clock,
  CheckCircle,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Calendar,
  Download,
  Sparkles,
  Target,
  Zap,
  Activity,
  Loader2,
  AlertCircle,
} from 'lucide-react'

type TimeRange = '7d' | '30d' | '90d' | '12m'

interface AnalyticsData {
  period: string
  summary: {
    totalClients: number
    totalTickets: number
    openTickets: number
    resolvedTickets: number
    avgResponseTime: string
    resolutionRate: string
  }
  ticketsByStatus: Array<{ status: string; count: number }>
  ticketsByCategory: Array<{ category: string; count: number; percentage: number }>
  ticketsByPriority: Array<{ priority: string; count: number }>
  topClients: Array<{ id: string; name: string; company: string; ticketCount: number }>
  managerStats: Array<{ id: string; name: string; ticketsHandled: number; resolved: number; resolutionRate: number }>
  recentActivity: Array<{ id: string; type: string; description: string; client: string; company: string | null; timestamp: string }>
  ticketTrend: Array<{ date: string; created: number; resolved: number }>
}

const statusColorMap: Record<string, string> = {
  open: 'bg-warning-500',
  in_progress: 'bg-brand-500',
  awaiting_client: 'bg-neutral-400',
  resolved: 'bg-success-500',
  closed: 'bg-purple-500',
}

const statusLabelMap: Record<string, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  awaiting_client: 'Awaiting',
  resolved: 'Resolved',
  closed: 'Closed',
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'ticket_created':
      return <Ticket className="h-4 w-4 text-warning-500" />
    case 'ticket_resolved':
      return <CheckCircle className="h-4 w-4 text-success-500" />
    case 'document_uploaded':
      return <FileText className="h-4 w-4 text-brand-500" />
    case 'client_invited':
      return <Users className="h-4 w-4 text-info-500" />
    default:
      return <Activity className="h-4 w-4 text-neutral-500" />
  }
}

export function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const result = await api.getAnalytics(timeRange)
        setData(result)
      } catch (err: any) {
        console.error('Failed to fetch analytics:', err)
        setError(err.message || 'Failed to load analytics')
      } finally {
        setIsLoading(false)
      }
    }
    fetchAnalytics()
  }, [timeRange])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="h-12 w-12 text-danger-500 mb-4" />
        <p className="text-lg font-semibold text-neutral-900">Failed to load analytics</p>
        <p className="text-neutral-500 mt-1">{error}</p>
        <Button className="mt-4" onClick={() => setTimeRange(timeRange)}>
          Try Again
        </Button>
      </div>
    )
  }

  const { summary, ticketsByStatus, ticketsByCategory, topClients, managerStats, recentActivity, ticketTrend } = data

  const totalStatusTickets = ticketsByStatus.reduce((sum, s) => sum + s.count, 0)
  const maxTicketTrend = Math.max(...ticketTrend.flatMap(d => [d.created, d.resolved]), 1)

  const metrics = [
    {
      label: 'Total clients',
      value: summary.totalClients,
      icon: Users,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      label: 'Open tickets',
      value: summary.openTickets,
      icon: Ticket,
      color: 'from-amber-500 to-orange-600',
    },
    {
      label: 'Avg response time',
      value: summary.avgResponseTime,
      icon: Clock,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      label: 'Resolution rate',
      value: summary.resolutionRate,
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-600',
    },
  ]

  return (
    <div className="space-y-6">
      <ParallaxHero
        backgroundImage={heroBackgrounds.analytics}
        overlayGradient="from-violet-600/90 via-purple-700/85 to-fuchsia-800/90"
        className="rounded-2xl"
        minHeight="auto"
      >
        <div className="p-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-purple-200" />
                <span className="text-purple-200 text-sm font-medium">
                  Insights & Metrics
                </span>
              </div>
              <h1 className="text-3xl font-bold mb-2">Analytics</h1>
              <p className="text-purple-100 max-w-md">
                Track team performance and client engagement
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Select
                value={timeRange}
                onValueChange={(value) => setTimeRange(value as TimeRange)}
                options={[
                  { value: '7d', label: 'Last 7 days' },
                  { value: '30d', label: 'Last 30 days' },
                  { value: '90d', label: 'Last 90 days' },
                  { value: '12m', label: 'Last 12 months' },
                ]}
                className="w-48"
              />
              <Button
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
                leftIcon={<Download className="h-4 w-4" />}
              >
                Export
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <Target className="h-5 w-5 text-purple-200" />
              </div>
              <p className="text-2xl font-bold mt-2">{summary.resolutionRate}</p>
              <p className="text-purple-200 text-sm">Resolution Rate</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <Zap className="h-5 w-5 text-warning-300" />
              </div>
              <p className="text-2xl font-bold mt-2">{summary.avgResponseTime}</p>
              <p className="text-purple-200 text-sm">Response time</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <Activity className="h-5 w-5 text-cyan-300" />
              </div>
              <p className="text-2xl font-bold mt-2">{summary.totalTickets}</p>
              <p className="text-purple-200 text-sm">Total tickets</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <TrendingUp className="h-5 w-5 text-emerald-300" />
              </div>
              <p className="text-2xl font-bold mt-2">{summary.totalClients}</p>
              <p className="text-purple-200 text-sm">Clients</p>
            </div>
          </div>
        </div>
      </ParallaxHero>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="group bg-white border-2 border-neutral-200 rounded-2xl p-5 hover:border-purple-300 hover:shadow-lg hover:shadow-purple-500/5 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={cn(
                'h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
                metric.color
              )}>
                <metric.icon className="h-6 w-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-neutral-900">{metric.value}</p>
            <p className="text-sm text-neutral-500 mt-1">{metric.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border-2 border-neutral-200 rounded-2xl p-6 hover:border-purple-200 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-neutral-900 text-lg">Ticket Activity</h3>
              <p className="text-sm text-neutral-500">Created vs resolved (last 7 days)</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500" />
                <span className="text-sm text-neutral-600">Created</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                <span className="text-sm text-neutral-600">Resolved</span>
              </div>
            </div>
          </div>

          {ticketTrend.length > 0 ? (
            <div className="flex items-end justify-between h-48 gap-3">
              {ticketTrend.map((day, index) => {
                const date = new Date(day.date)
                const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex items-end justify-center gap-1.5 h-40">
                      <div
                        className="w-6 bg-gradient-to-t from-purple-500 to-fuchsia-400 rounded-t-lg transition-all hover:opacity-80"
                        style={{ height: `${(day.created / maxTicketTrend) * 100}%`, minHeight: day.created > 0 ? '8px' : '0' }}
                        title={`Created: ${day.created}`}
                      />
                      <div
                        className="w-6 bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-lg transition-all hover:opacity-80"
                        style={{ height: `${(day.resolved / maxTicketTrend) * 100}%`, minHeight: day.resolved > 0 ? '8px' : '0' }}
                        title={`Resolved: ${day.resolved}`}
                      />
                    </div>
                    <span className="text-xs font-medium text-neutral-500">{dayName}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-neutral-500">
              No ticket data for this period
            </div>
          )}
        </div>

        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 hover:border-purple-200 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-neutral-900 text-lg">By Status</h3>
            <BarChart3 className="h-5 w-5 text-neutral-400" />
          </div>

          {ticketsByStatus.length > 0 ? (
            <>
              <div className="flex items-center justify-center mb-6">
                <div className="relative h-36 w-36">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                    {ticketsByStatus.reduce((acc, item, index) => {
                      const percentage = totalStatusTickets > 0 ? (item.count / totalStatusTickets) * 100 : 0
                      const prevPercentage = ticketsByStatus
                        .slice(0, index)
                        .reduce((sum, i) => sum + (totalStatusTickets > 0 ? (i.count / totalStatusTickets) * 100 : 0), 0)
                      const strokeDasharray = `${percentage * 2.51} ${251 - percentage * 2.51}`
                      const strokeDashoffset = -prevPercentage * 2.51

                      const colorHexMap: Record<string, string> = {
                        'bg-warning-500': '#f59e0b',
                        'bg-brand-500': '#4f6ef7',
                        'bg-neutral-400': '#a3a3a3',
                        'bg-success-500': '#22c55e',
                        'bg-purple-500': '#a855f7',
                      }
                      const color = statusColorMap[item.status] || 'bg-neutral-400'

                      acc.push(
                        <circle
                          key={item.status}
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke={colorHexMap[color] || '#a3a3a3'}
                          strokeWidth="14"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all"
                        />
                      )
                      return acc
                    }, [] as React.ReactNode[])}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-neutral-900">{totalStatusTickets}</span>
                    <span className="text-xs text-neutral-500">Total</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {ticketsByStatus.map((item) => (
                  <div key={item.status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn('h-3 w-3 rounded-full', statusColorMap[item.status] || 'bg-neutral-400')} />
                      <span className="text-sm text-neutral-700">{statusLabelMap[item.status] || item.status}</span>
                    </div>
                    <span className="text-sm font-bold text-neutral-900">{item.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-48 text-neutral-500">
              No status data
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 hover:border-purple-200 transition-colors">
          <h3 className="font-semibold text-neutral-900 text-lg mb-6">Ticket Categories</h3>
          {ticketsByCategory.length > 0 ? (
            <div className="space-y-4">
              {ticketsByCategory.map((item, index) => {
                const colors = [
                  'from-purple-500 to-fuchsia-500',
                  'from-blue-500 to-indigo-500',
                  'from-emerald-500 to-teal-500',
                  'from-amber-500 to-orange-500',
                  'from-neutral-400 to-neutral-500',
                ]
                return (
                  <div key={item.category}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-neutral-700 capitalize">{item.category}</span>
                      <span className="text-sm text-neutral-500">{item.count}</span>
                    </div>
                    <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all bg-gradient-to-r', colors[index % colors.length])}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-neutral-500">
              No category data
            </div>
          )}
        </div>

        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 hover:border-purple-200 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-neutral-900 text-lg">Most Active Clients</h3>
            <Badge variant="neutral" size="sm">This period</Badge>
          </div>
          {topClients.length > 0 ? (
            <div className="space-y-4">
              {topClients.map((client, index) => (
                <div key={client.id} className="flex items-center gap-3">
                  <span className={cn(
                    'h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold',
                    index === 0 ? 'bg-amber-100 text-amber-700' :
                    index === 1 ? 'bg-neutral-200 text-neutral-600' :
                    index === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-neutral-100 text-neutral-500'
                  )}>
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-900 truncate">{client.name}</p>
                    <p className="text-xs text-neutral-500 truncate">{client.company || 'No company'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-neutral-900">{client.ticketCount}</p>
                    <p className="text-xs text-neutral-500">tickets</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-neutral-500">
              No client data
            </div>
          )}
        </div>

        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 hover:border-purple-200 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-neutral-900 text-lg">Recent Activity</h3>
            <Calendar className="h-5 w-5 text-neutral-400" />
          </div>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="h-8 w-8 bg-neutral-50 rounded-full flex items-center justify-center flex-shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-neutral-700 truncate">{activity.description}</p>
                    <p className="text-xs text-neutral-500">{formatRelativeTime(activity.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-neutral-500">
              No recent activity
            </div>
          )}
        </div>
      </div>

      {managerStats.length > 0 && (
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 hover:border-purple-200 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-neutral-900 text-lg">Team Performance</h3>
              <p className="text-sm text-neutral-500">Individual team member metrics</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-neutral-100">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-500">Team Member</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-500">Tickets Handled</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-500">Resolved</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-500">Resolution Rate</th>
                </tr>
              </thead>
              <tbody>
                {managerStats.map((manager, index) => {
                  const colors = [
                    'from-purple-500 to-fuchsia-500',
                    'from-emerald-500 to-teal-500',
                    'from-amber-500 to-orange-500',
                    'from-blue-500 to-indigo-500',
                    'from-rose-500 to-pink-500',
                  ]
                  const initials = manager.name.split(' ').map(n => n[0]).join('')
                  return (
                    <tr key={manager.id} className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className={cn('h-10 w-10 rounded-full flex items-center justify-center bg-gradient-to-br', colors[index % colors.length])}>
                            <span className="text-sm font-bold text-white">{initials}</span>
                          </div>
                          <span className="text-sm font-semibold text-neutral-900">{manager.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm font-medium text-neutral-700">{manager.ticketsHandled}</td>
                      <td className="py-4 px-4 text-sm font-medium text-neutral-700">{manager.resolved}</td>
                      <td className="py-4 px-4">
                        <Badge variant={manager.resolutionRate >= 90 ? 'success' : manager.resolutionRate >= 70 ? 'warning' : 'danger'}>
                          {manager.resolutionRate}%
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
