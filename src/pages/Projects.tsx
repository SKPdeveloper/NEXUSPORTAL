import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useProjectStore } from '@/stores/projectStore'
import { cn, formatDate, formatRelativeTime } from '@/lib/utils'
import { toast } from '@/stores/uiStore'
import {
  Button,
  Badge,
  Avatar,
  ProjectStatusBadge,
  EmptyProjectsClient,
  EmptyProjectsManager,
  Drawer,
  Modal,
  Input,
  Textarea,
  ParallaxHero,
  heroBackgrounds,
  DatePicker,
} from '@/components/ui'
import {
  Plus,
  Calendar,
  CheckCircle2,
  Circle,
  AlertCircle,
  FolderKanban,
  Sparkles,
  ArrowRight,
  Clock,
  Target,
  TrendingUp,
  Users,
  ChevronRight,
  Layers,
  Flag,
  Play,
  Pause,
  BarChart3,
  User,
  Building,
  ExternalLink,
  Activity,
  Zap,
  Send,
  Wallet,
} from 'lucide-react'
import { milestoneTemplates, generateMilestonesFromTemplate, getTemplateCategories } from '@/data/milestoneTemplates'
import { useBalanceStore, parseBudget, formatCurrency } from '@/stores/balanceStore'
import type { MilestoneStatus, ProjectStatus } from '@/types'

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

// Status config
const statusConfig: Record<ProjectStatus, { icon: React.ElementType; color: string; bg: string; gradient: string }> = {
  draft: { icon: Circle, color: 'text-neutral-500', bg: 'bg-neutral-100', gradient: 'from-neutral-400 to-neutral-500' },
  pending_approval: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', gradient: 'from-amber-500 to-orange-600' },
  active: { icon: Play, color: 'text-green-600', bg: 'bg-green-100', gradient: 'from-green-500 to-emerald-600' },
  completed: { icon: CheckCircle2, color: 'text-purple-600', bg: 'bg-purple-100', gradient: 'from-purple-500 to-violet-600' },
  on_hold: { icon: Pause, color: 'text-amber-600', bg: 'bg-amber-100', gradient: 'from-amber-500 to-orange-600' },
  rejected: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100', gradient: 'from-red-500 to-rose-600' },
}

export function ProjectsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const {
    projects,
    fetchProjects,
    createProject,
    updateProjectStatus,
    getProjectsByClientId,
    getAllProjects,
  } = useProjectStore()
  const {
    balance,
    fetchBalance,
    canAfford,
  } = useBalanceStore()

  const isManager = user?.role === 'manager' || user?.role === 'admin'

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null) // Project ID to reject
  const [rejectionReason, setRejectionReason] = useState('')

  // Create form state
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectDescription, setNewProjectDescription] = useState('')
  const [newProjectBudget, setNewProjectBudget] = useState('')
  const [newProjectTargetDate, setNewProjectTargetDate] = useState<Date | null>(null)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('web-basic')
  const [isCreating, setIsCreating] = useState(false)

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects()
  }, [])

  // Fetch balance on mount for clients
  useEffect(() => {
    if (!isManager) {
      fetchBalance()
    }
  }, [isManager])

  // Client balance (from API)
  const clientBalance = !isManager ? { available: balance, totalReserved: 0 } : null

  // Get projects based on role
  const allProjects = isManager ? getAllProjects() : getProjectsByClientId(user?.id || '')

  const filteredProjects = statusFilter === 'all'
    ? allProjects
    : allProjects.filter(p => p.status === statusFilter)

  const selectedProject = selectedProjectId
    ? allProjects.find((p) => p.id === selectedProjectId)
    : null

  // Statistics
  const stats = {
    total: allProjects.length,
    active: allProjects.filter((p) => p.status === 'active').length,
    completed: allProjects.filter((p) => p.status === 'completed').length,
    onHold: allProjects.filter((p) => p.status === 'on_hold').length,
    pending: allProjects.filter((p) => p.status === 'pending_approval').length,
  }

  // Calculate average progress
  const avgProgress = allProjects.length > 0
    ? Math.round(allProjects.reduce((acc, p) => acc + p.progress, 0) / allProjects.length)
    : 0

  const handleCreateProject = () => {
    setShowCreateModal(true)
  }

  const handleSubmitProject = async () => {
    if (!user || !newProjectName.trim()) {
      toast.error('Please enter a project name')
      return
    }

    // Budget check for clients
    const budgetAmount = parseBudget(newProjectBudget)
    if (!isManager && budgetAmount > 0 && !canAfford(budgetAmount)) {
      toast.error(`Insufficient balance. You need ${formatCurrency(budgetAmount)} but have ${formatCurrency(balance)} available.`)
      return
    }

    setIsCreating(true)
    try {
      // Generate milestones from selected template
      const template = milestoneTemplates.find(t => t.id === selectedTemplateId)
      const startDate = new Date()
      const milestones = template
        ? generateMilestonesFromTemplate(template, startDate).map((m, index) => ({
            title: m.title,
            description: m.description,
            dueDate: m.dueDate,
            order: index,
          }))
        : []

      // Auto-calculate target end date based on last milestone
      let endDateStr: string | undefined
      if (newProjectTargetDate) {
        endDateStr = newProjectTargetDate.toISOString()
      } else if (milestones.length > 0) {
        endDateStr = milestones[milestones.length - 1].dueDate
      }

      const project = await createProject({
        name: newProjectName,
        description: newProjectDescription || undefined,
        clientId: user.id,
        budget: budgetAmount > 0 ? budgetAmount : undefined,
        startDate: startDate.toISOString(),
        endDate: endDateStr,
        milestones: milestones.length > 0 ? milestones : undefined,
      })

      toast.success(`Project "${project.name}" created with ${milestones.length} milestones`)
      setShowCreateModal(false)
      resetCreateForm()
    } catch (err: any) {
      toast.error(err.message || 'Failed to create project')
    } finally {
      setIsCreating(false)
    }
  }

  const handleSubmitForApproval = async (projectId: string) => {
    try {
      await updateProjectStatus(projectId, 'pending_approval')
      toast.success('Project submitted for approval')
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit project')
    }
  }

  const handleApproveProject = async (projectId: string) => {
    if (!user) return
    const project = allProjects.find(p => p.id === projectId)
    if (!project) return

    try {
      await updateProjectStatus(projectId, 'active')
      toast.success(`Project "${project.name}" approved and is now active`)
      setSelectedProjectId(null)
    } catch (err: any) {
      toast.error(err.message || 'Failed to approve project')
    }
  }

  const handleOpenRejectModal = (projectId: string) => {
    setShowRejectModal(projectId)
  }

  const handleConfirmReject = async () => {
    if (!user || !showRejectModal || !rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }
    const project = allProjects.find(p => p.id === showRejectModal)
    if (!project) return

    try {
      await updateProjectStatus(showRejectModal, 'cancelled')
      toast.success(`Project "${project.name}" has been rejected`)
      setShowRejectModal(null)
      setRejectionReason('')
      setSelectedProjectId(null)
    } catch (err: any) {
      toast.error(err.message || 'Failed to reject project')
    }
  }

  const resetCreateForm = () => {
    setNewProjectName('')
    setNewProjectDescription('')
    setNewProjectBudget('')
    setNewProjectTargetDate(null)
    setSelectedTemplateId('web-basic')
  }

  return (
    <div className="space-y-6">
      {/* Hero Header with Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.projects}
        overlayGradient="from-purple-600/90 via-purple-700/85 to-indigo-900/90"
        className="rounded-3xl"
        minHeight="auto"
      >
        <div className="p-8 lg:p-10 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <FolderKanban className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-purple-200 text-sm font-medium">Project Center</p>
                  <h1 className="text-2xl lg:text-3xl font-bold">
                    {isManager ? 'Projects' : 'My Projects'}
                  </h1>
                </div>
              </div>
              <p className="text-purple-100 max-w-lg">
                {isManager
                  ? 'Review client projects, approve requests, and track progress.'
                  : 'Create and track your projects. Submit for manager approval when ready.'}
              </p>

              {/* Quick progress indicator */}
              {!isManager && stats.active > 0 && (
                <div className="flex items-center gap-4 mt-6">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-white/80 text-sm">{stats.active} active project{stats.active > 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-white/60" />
                    <span className="text-white/80 text-sm">{avgProgress}% avg progress</span>
                  </div>
                </div>
              )}
            </div>

            {/* Balance + New Project for clients */}
            {!isManager && clientBalance && (
              <div className="flex flex-col gap-4">
                {/* Balance Card */}
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <p className="text-purple-200 text-xs font-medium mb-1">Available Balance</p>
                  <p className="text-2xl font-bold text-white">{formatCurrency(clientBalance.available)}</p>
                  {clientBalance.totalReserved > 0 && (
                    <p className="text-xs text-purple-300 mt-1">
                      {formatCurrency(clientBalance.totalReserved)} reserved in pending projects
                    </p>
                  )}
                </div>

                <Button
                  onClick={handleCreateProject}
                  size="lg"
                  className="bg-white text-purple-600 hover:bg-purple-50 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
                  leftIcon={<Plus className="h-5 w-5" />}
                >
                  New Project
                </Button>
              </div>
            )}

            {/* Fallback button if no balance data */}
            {!isManager && !clientBalance && (
              <Button
                onClick={handleCreateProject}
                size="lg"
                className="bg-white text-purple-600 hover:bg-purple-50 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
                leftIcon={<Plus className="h-5 w-5" />}
              >
                New Project
              </Button>
            )}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <StatCard value={stats.total} label="Total projects" icon={Layers} />
            <StatCard value={stats.active} label="Active" icon={TrendingUp} highlight />
            <StatCard value={stats.completed} label="Completed" icon={CheckCircle2} />
            <StatCard value={stats.onHold} label="On Hold" icon={Clock} />
          </div>
        </div>
      </ParallaxHero>

      {/* Status Filter */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {[
          { value: 'all', label: 'All Projects', count: stats.total },
          ...(isManager ? [{ value: 'pending_approval', label: 'Pending Approval', count: stats.pending }] : []),
          { value: 'active', label: 'Active', count: stats.active },
          { value: 'completed', label: 'Completed', count: stats.completed },
          { value: 'on_hold', label: 'On Hold', count: stats.onHold },
        ].map((filter) => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value as 'all' | ProjectStatus)}
            className={cn(
              'group flex items-center gap-2 px-5 py-3 rounded-xl font-medium whitespace-nowrap transition-all border-2',
              statusFilter === filter.value
                ? 'bg-purple-500 text-white border-purple-500 shadow-lg shadow-purple-500/25'
                : 'bg-white text-neutral-600 border-neutral-200 hover:border-purple-300 hover:bg-purple-50'
            )}
          >
            <span>{filter.label}</span>
            <span className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-bold',
              statusFilter === filter.value ? 'bg-white/20' : 'bg-neutral-100'
            )}>
              {filter.count}
            </span>
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-dashed border-neutral-200 p-12">
          {statusFilter !== 'all' ? (
            <div className="text-center">
              <div className="h-16 w-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FolderKanban className="h-8 w-8 text-neutral-400" />
              </div>
              <p className="font-semibold text-neutral-900 mb-1">No {statusFilter.replace('_', ' ')} projects</p>
              <p className="text-sm text-neutral-500">Try changing the filter to see other projects</p>
            </div>
          ) : isManager ? (
            <div className="text-center">
              <div className="h-16 w-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FolderKanban className="h-8 w-8 text-neutral-400" />
              </div>
              <p className="font-semibold text-neutral-900 mb-1">No projects to manage</p>
              <p className="text-sm text-neutral-500">Client projects will appear here when they create them</p>
            </div>
          ) : (
            <EmptyProjectsClient onAction={handleCreateProject} />
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Results count */}
          <div className="flex items-center justify-between px-1">
            <p className="text-sm text-neutral-500">
              Showing <span className="font-semibold text-neutral-900">{filteredProjects.length}</span> projects
            </p>
          </div>

          {/* Projects */}
          <div className="grid gap-5">
            {filteredProjects.map((project, index) => {
              const StatusIcon = statusConfig[project.status].icon
              const completedMilestones = project.milestones?.filter(m => m.status === 'completed').length || 0
              const totalMilestones = project.milestones?.length || 0

              return (
                <div
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className={cn(
                    'group relative bg-white rounded-2xl border-2 p-6 cursor-pointer transition-all duration-300',
                    'hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-0.5',
                    'active:scale-[0.995]'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Status indicator line */}
                  <div className={cn(
                    "absolute left-0 top-4 bottom-4 w-1.5 rounded-r-full bg-gradient-to-b",
                    statusConfig[project.status].gradient
                  )} />

                  <div className="pl-4">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-5">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className={cn(
                          'h-14 w-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-all group-hover:scale-110 group-hover:shadow-lg',
                          statusConfig[project.status].bg
                        )}>
                          <StatusIcon className={cn('h-7 w-7', statusConfig[project.status].color)} />
                        </div>

                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-neutral-900 group-hover:text-purple-600 transition-colors">
                              {project.name}
                            </h3>
                            <ProjectStatusBadge status={project.status} />
                          </div>
                          <p className="text-neutral-500 max-w-xl line-clamp-2">{project.description}</p>

                          {/* Meta */}
                          <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-neutral-500">
                            {isManager && project.clientName && (
                              <span className="flex items-center gap-1.5">
                                <User className="h-4 w-4" />
                                {project.clientName}
                              </span>
                            )}
                            {(project.startDate || project.endDate) && (
                              <span className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4" />
                                {project.startDate ? formatDate(project.startDate) : 'TBD'} — {project.endDate ? formatDate(project.endDate) : 'TBD'}
                              </span>
                            )}
                            <span className="flex items-center gap-1.5">
                              <Target className="h-4 w-4" />
                              {completedMilestones}/{totalMilestones} milestones
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Arrow & Actions */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-sm text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity font-medium hidden lg:block">
                          View details
                        </span>
                        <ChevronRight className="h-6 w-6 text-neutral-300 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>

                    {/* Progress Section */}
                    <div className="bg-gradient-to-br from-neutral-50 to-white rounded-xl p-5 border border-neutral-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Activity className="h-4 w-4 text-neutral-400" />
                          <span className="font-medium text-neutral-700">Progress</span>
                        </div>
                        <span className="text-xl font-bold text-neutral-900">{project.progress}%</span>
                      </div>
                      <div className="h-3 bg-neutral-200 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-700 group-hover:shadow-lg',
                            project.status === 'completed'
                              ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                              : 'bg-gradient-to-r from-purple-500 to-indigo-500'
                          )}
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>

                      {/* Milestones preview */}
                      {project.milestones && project.milestones.length > 0 && (
                        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-neutral-100">
                          <div className="flex -space-x-2">
                            {project.milestones.slice(0, 4).map((milestone, i) => (
                              <div
                                key={milestone.id}
                                className={cn(
                                  "h-8 w-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold",
                                  milestone.status === 'completed' && "bg-green-100 text-green-600",
                                  milestone.status === 'in_progress' && "bg-purple-100 text-purple-600",
                                  milestone.status === 'pending' && "bg-neutral-100 text-neutral-500"
                                )}
                              >
                                {milestone.status === 'completed' ? '✓' : i + 1}
                              </div>
                            ))}
                            {project.milestones.length > 4 && (
                              <div className="h-8 w-8 rounded-full border-2 border-white bg-neutral-100 flex items-center justify-center text-xs font-bold text-neutral-500">
                                +{project.milestones.length - 4}
                              </div>
                            )}
                          </div>
                          <span className="text-sm text-neutral-500">
                            {completedMilestones} of {totalMilestones} completed
                          </span>
                        </div>
                      )}

                      {/* Completion date for completed projects */}
                      {project.status === 'completed' && project.completedAt && (
                        <p className="text-sm text-green-600 mt-4 flex items-center gap-1.5 font-medium">
                          <CheckCircle2 className="h-4 w-4" />
                          Completed {formatDate(project.completedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Project Detail Drawer */}
      <Drawer
        open={!!selectedProject}
        onOpenChange={() => setSelectedProjectId(null)}
        title={selectedProject?.name}
        size="lg"
      >
        {selectedProject && (
          <ProjectDrawerContent
            project={selectedProject}
            isManager={isManager}
            onSubmitForApproval={handleSubmitForApproval}
            onApprove={handleApproveProject}
            onReject={handleOpenRejectModal}
          />
        )}
      </Drawer>

      {/* Reject Project Modal */}
      <Modal
        open={!!showRejectModal}
        onOpenChange={() => {
          setShowRejectModal(null)
          setRejectionReason('')
        }}
        title="Reject Project"
      >
        <div className="space-y-4">
          <p className="text-neutral-600">
            Please provide a reason for rejecting this project.
          </p>
          <Textarea
            label="Rejection Reason"
            placeholder="Explain why this project is being rejected..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
            required
          />
          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowRejectModal(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmReject}
              disabled={!rejectionReason.trim()}
              variant="danger"
            >
              Reject Project
            </Button>
          </div>
        </div>
      </Modal>

      {/* Create Project Modal */}
      <Modal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        title="Create New Project"
        size="lg"
      >
        <div className="space-y-6">
          <Input
            label="Project Name"
            placeholder="e.g., Website Redesign"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            required
          />

          <Textarea
            label="Description"
            placeholder="Describe what this project is about, goals, requirements..."
            value={newProjectDescription}
            onChange={(e) => setNewProjectDescription(e.target.value)}
            rows={4}
          />

          {/* Milestone Template Selection */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Project Template
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto border border-neutral-200 rounded-lg p-2 bg-neutral-50">
              {milestoneTemplates.map((template) => {
                const isSelected = selectedTemplateId === template.id
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(template.id)}
                    className={cn(
                      'w-full text-left p-3 rounded-lg border-2 transition-all',
                      isSelected
                        ? 'bg-purple-50 border-purple-500 ring-1 ring-purple-500'
                        : 'bg-white border-neutral-200 hover:border-purple-300 hover:bg-purple-50/50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className={cn(
                          'font-medium',
                          isSelected ? 'text-purple-700' : 'text-neutral-900'
                        )}>
                          {template.name}
                        </p>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          {template.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant="neutral" size="sm">
                          {template.category}
                        </Badge>
                        <Badge variant={isSelected ? 'success' : 'neutral'} size="sm">
                          {template.milestones.length} milestones
                        </Badge>
                      </div>
                    </div>
                    {isSelected && template.milestones.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-purple-200">
                        <p className="text-xs font-medium text-purple-600 mb-2">Included milestones:</p>
                        <div className="flex flex-wrap gap-1">
                          {template.milestones.map((m, i) => (
                            <span key={i} className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                              {m.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Balance info */}
          {clientBalance && (
            <div className={cn(
              "flex items-center gap-3 p-3 rounded-lg border",
              parseBudget(newProjectBudget) > clientBalance.available
                ? "bg-red-50 border-red-200"
                : "bg-green-50 border-green-200"
            )}>
              <Wallet className={cn(
                "h-5 w-5",
                parseBudget(newProjectBudget) > clientBalance.available
                  ? "text-red-500"
                  : "text-green-500"
              )} />
              <div className="flex-1">
                <p className={cn(
                  "text-sm font-medium",
                  parseBudget(newProjectBudget) > clientBalance.available
                    ? "text-red-700"
                    : "text-green-700"
                )}>
                  Available: {formatCurrency(clientBalance.available)}
                </p>
                {parseBudget(newProjectBudget) > 0 && (
                  <p className={cn(
                    "text-xs",
                    parseBudget(newProjectBudget) > clientBalance.available
                      ? "text-red-600"
                      : "text-green-600"
                  )}>
                    {parseBudget(newProjectBudget) > clientBalance.available
                      ? `Insufficient funds! Need ${formatCurrency(parseBudget(newProjectBudget) - clientBalance.available)} more`
                      : `After this project: ${formatCurrency(clientBalance.available - parseBudget(newProjectBudget))}`
                    }
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Project Budget"
              placeholder="e.g., 10000"
              value={newProjectBudget}
              onChange={(e) => setNewProjectBudget(e.target.value)}
              hint="Amount will be reserved from your balance"
            />

            <DatePicker
              label="Target End Date (auto-calculated if empty)"
              value={newProjectTargetDate}
              onChange={setNewProjectTargetDate}
              minDate={new Date()}
            />
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-purple-700">
              <strong>Note:</strong> Your project will be created as a draft with the selected milestone template. Submit it for manager approval when ready.
            </p>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitProject}
              loading={isCreating}
              disabled={!newProjectName.trim()}
            >
              Create Project
            </Button>
          </div>
        </div>
      </Modal>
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
      <p className="text-purple-200 text-sm">{label}</p>
    </div>
  )
}

// Project Drawer Content
function ProjectDrawerContent({
  project,
  isManager,
  onSubmitForApproval,
  onApprove,
  onReject,
}: {
  project: ReturnType<typeof useProjectStore.getState>['projects'][0]
  isManager: boolean
  onSubmitForApproval: (id: string) => void
  onApprove: (id: string) => void
  onReject: (id: string) => void
}) {
  const StatusIcon = statusConfig[project.status].icon
  const completedMilestones = project.milestones?.filter(m => m.status === 'completed').length || 0
  const totalMilestones = project.milestones?.length || 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className={cn(
          "h-14 w-14 rounded-xl flex items-center justify-center",
          statusConfig[project.status].bg
        )}>
          <StatusIcon className={cn("h-7 w-7", statusConfig[project.status].color)} />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-neutral-900">{project.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <ProjectStatusBadge status={project.status} />
            {project.status === 'on_hold' && (
              <span className="text-sm text-neutral-500">Temporarily paused</span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-gradient-to-br from-neutral-50 to-white rounded-xl p-5 border border-neutral-100">
        <p className="text-sm text-neutral-500 mb-2 font-medium">Description</p>
        <p className="text-neutral-700 leading-relaxed">{project.description}</p>
      </div>

      {/* Progress */}
      <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl p-5 border border-purple-100">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-neutral-900">Overall Progress</span>
          <span className="text-2xl font-bold text-purple-600">{project.progress}%</span>
        </div>
        <div className="h-4 bg-purple-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all"
            style={{ width: `${project.progress}%` }}
          />
        </div>
        <p className="text-sm text-neutral-500 mt-3">
          {completedMilestones} of {totalMilestones} milestones completed
        </p>
      </div>

      {/* Meta Grid */}
      <div className="grid grid-cols-2 gap-4">
        <DetailCard icon={Calendar} label="Start date" value={project.startDate ? formatDate(project.startDate) : 'Not set'} />
        <DetailCard icon={Flag} label="Target date" value={project.endDate ? formatDate(project.endDate) : 'Not set'} />
        <DetailCard icon={User} label="Manager" value={project.managerName || 'Pending approval'} />
        <DetailCard icon={Target} label="Milestones" value={`${completedMilestones}/${totalMilestones}`} />
      </div>

      {/* Client info (for managers) */}
      {isManager && project.clientName && (
        <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl p-5 border border-purple-100">
          <p className="text-sm text-purple-600 mb-3 font-medium">Client Information</p>
          <div className="flex items-center gap-3">
            <Avatar name={project.clientName} size="lg" />
            <div>
              <p className="font-semibold text-neutral-900">{project.clientName}</p>
              {project.clientEmail && <p className="text-sm text-neutral-500">{project.clientEmail}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Milestones */}
      {project.milestones && project.milestones.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-neutral-900 mb-3 flex items-center gap-2">
            <Target className="h-4 w-4 text-purple-500" />
            Milestones
          </p>
          <div className="space-y-3">
            {project.milestones.map((milestone, index) => (
              <div
                key={milestone.id}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border transition-all",
                  milestone.status === 'completed' && "bg-green-50 border-green-200",
                  milestone.status === 'in_progress' && "bg-purple-50 border-purple-200",
                  milestone.status === 'pending' && "bg-neutral-50 border-neutral-200"
                )}
              >
                <div className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0",
                  milestone.status === 'completed' && "bg-green-100",
                  milestone.status === 'in_progress' && "bg-purple-100",
                  milestone.status === 'pending' && "bg-neutral-100"
                )}>
                  {milestone.status === 'completed' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : milestone.status === 'in_progress' ? (
                    <Zap className="h-4 w-4 text-purple-600" />
                  ) : (
                    <Circle className="h-4 w-4 text-neutral-400" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={cn(
                    "font-medium",
                    milestone.status === 'completed' && "text-green-700",
                    milestone.status === 'in_progress' && "text-purple-700",
                    milestone.status === 'pending' && "text-neutral-600"
                  )}>
                    {milestone.title}
                  </p>
                  {milestone.dueDate && (
                    <p className="text-xs text-neutral-500">Due {formatDate(milestone.dueDate)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-3">
        {/* Manager approval buttons for pending projects */}
        {isManager && project.status === 'pending_approval' && (
          <div className="flex gap-3">
            <Button
              className="flex-1 bg-green-500 hover:bg-green-600"
              size="lg"
              onClick={() => onApprove(project.id)}
              leftIcon={<CheckCircle2 className="h-5 w-5" />}
            >
              Approve
            </Button>
            <Button
              className="flex-1"
              size="lg"
              variant="danger"
              onClick={() => onReject(project.id)}
              leftIcon={<AlertCircle className="h-5 w-5" />}
            >
              Reject
            </Button>
          </div>
        )}

        {/* Submit for approval button - only for draft projects and non-managers */}
        {project.status === 'draft' && !isManager && (
          <Button
            className="w-full"
            size="lg"
            onClick={() => onSubmitForApproval(project.id)}
            leftIcon={<Send className="h-5 w-5" />}
          >
            Submit for Approval
          </Button>
        )}

        <Link to={`/projects/${project.id}`}>
          <Button
            className="w-full"
            size="lg"
            variant={project.status === 'draft' && !isManager ? 'outline' : 'primary'}
            rightIcon={<ExternalLink className="h-5 w-5" />}
          >
            View Full Project Details
          </Button>
        </Link>
      </div>
    </div>
  )
}

// Detail Card Component
function DetailCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 hover:border-purple-200 hover:shadow-md transition-all">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-neutral-400" />
        <p className="text-sm text-neutral-500">{label}</p>
      </div>
      <p className="font-semibold text-neutral-900">{value}</p>
    </div>
  )
}
