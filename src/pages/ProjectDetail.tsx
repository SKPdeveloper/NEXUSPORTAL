import { useState, useEffect, useRef } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { cn, formatDate } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useProjectStore, type ProjectStatus, type MilestoneStatus } from '@/stores/projectStore'
import { useDocumentStore } from '@/stores/documentStore'
import { toast } from '@/stores/uiStore'
import { Button, Badge, Input, Modal, Textarea, ProjectStatusBadge } from '@/components/ui'
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle,
  Circle,
  AlertCircle,
  FileText,
  MessageSquare,
  User,
  MoreVertical,
  Plus,
  Download,
  Send,
  Play,
  Pause,
  Flag,
  TrendingUp,
  Users,
  Briefcase,
  Mail,
  FileArchive,
  Image,
  FileCode,
  Target,
  Zap,
  LayoutDashboard,
  ListChecks,
  FolderOpen,
  MessagesSquare,
  Check,
  X,
  XCircle,
} from 'lucide-react'

// Hook for number animation
function useCountUp(end: number, duration: number = 1500) {
  const [count, setCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) return

    let startTime: number
    let animationFrame: number

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const progress = Math.min((currentTime - startTime) / duration, 1)
      const easeOut = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(easeOut * end))

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      }
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [isVisible, end, duration])

  return { count, ref }
}


// Project status configuration
const statusConfig: Record<ProjectStatus, {
  icon: typeof Play
  label: string
  color: string
  bg: string
  gradient: string
  badgeVariant: 'success' | 'warning' | 'info' | 'danger' | 'neutral'
}> = {
  draft: {
    icon: Circle,
    label: 'Draft',
    color: 'text-neutral-600',
    bg: 'bg-neutral-100',
    gradient: 'from-neutral-400 to-neutral-500',
    badgeVariant: 'neutral',
  },
  pending_approval: {
    icon: Clock,
    label: 'Pending Approval',
    color: 'text-amber-600',
    bg: 'bg-amber-100',
    gradient: 'from-amber-500 to-orange-600',
    badgeVariant: 'warning',
  },
  active: {
    icon: Play,
    label: 'Active',
    color: 'text-green-600',
    bg: 'bg-green-100',
    gradient: 'from-green-500 to-emerald-600',
    badgeVariant: 'success',
  },
  on_hold: {
    icon: Pause,
    label: 'On Hold',
    color: 'text-amber-600',
    bg: 'bg-amber-100',
    gradient: 'from-amber-500 to-orange-600',
    badgeVariant: 'warning',
  },
  completed: {
    icon: CheckCircle,
    label: 'Completed',
    color: 'text-purple-600',
    bg: 'bg-purple-100',
    gradient: 'from-purple-500 to-violet-600',
    badgeVariant: 'info',
  },
  rejected: {
    icon: XCircle,
    label: 'Rejected',
    color: 'text-red-600',
    bg: 'bg-red-100',
    gradient: 'from-red-500 to-rose-600',
    badgeVariant: 'danger',
  },
}

// Milestone status configuration
const milestoneStatusConfig = {
  completed: {
    icon: CheckCircle,
    color: 'text-green-500',
    bg: 'bg-green-100',
    gradient: 'from-green-500 to-emerald-600',
    lineColor: 'bg-green-500',
  },
  in_progress: {
    icon: Play,
    color: 'text-blue-500',
    bg: 'bg-blue-100',
    gradient: 'from-blue-500 to-cyan-600',
    lineColor: 'bg-blue-500',
  },
  overdue: {
    icon: AlertCircle,
    color: 'text-red-500',
    bg: 'bg-red-100',
    gradient: 'from-red-500 to-rose-600',
    lineColor: 'bg-red-500',
  },
  pending: {
    icon: Circle,
    color: 'text-neutral-400',
    bg: 'bg-neutral-100',
    gradient: 'from-neutral-400 to-neutral-500',
    lineColor: 'bg-neutral-300',
  },
}

// File type configuration
const fileTypeConfig = {
  pdf: { icon: FileText, color: 'text-red-500', bg: 'bg-red-50' },
  image: { icon: Image, color: 'text-purple-500', bg: 'bg-purple-50' },
  code: { icon: FileCode, color: 'text-blue-500', bg: 'bg-blue-50' },
  archive: { icon: FileArchive, color: 'text-amber-500', bg: 'bg-amber-50' },
  other: { icon: FileText, color: 'text-neutral-500', bg: 'bg-neutral-50' },
}

// Milestone status icon component
function MilestoneIcon({ status }: { status: MilestoneStatus }) {
  const config = milestoneStatusConfig[status]
  const Icon = config.icon

  return (
    <div className={cn(
      'h-10 w-10 rounded-full flex items-center justify-center shadow-md',
      'bg-gradient-to-br',
      config.gradient,
      status === 'pending' && 'bg-white border-2 border-neutral-200 shadow-none'
    )}>
      <Icon className={cn(
        'h-5 w-5',
        status === 'pending' ? 'text-neutral-400' : 'text-white'
      )} />
    </div>
  )
}

// Detail card component
function DetailCard({
  icon: Icon,
  label,
  value,
  subValue,
  gradient = 'from-brand-500 to-purple-600',
}: {
  icon: React.ElementType
  label: string
  value: string
  subValue?: string
  gradient?: string
}) {
  return (
    <div className="group relative overflow-hidden bg-white border border-neutral-200 rounded-xl p-4 hover:shadow-lg hover:border-neutral-300 transition-all duration-300">
      <div className={cn(
        'absolute top-0 left-0 w-1 h-full bg-gradient-to-b opacity-0 group-hover:opacity-100 transition-opacity',
        gradient
      )} />
      <div className="flex items-start gap-3">
        <div className={cn(
          'h-10 w-10 rounded-lg flex items-center justify-center bg-gradient-to-br',
          gradient,
          'shadow-md'
        )}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm text-neutral-500">{label}</p>
          <p className="font-semibold text-neutral-900">{value}</p>
          {subValue && <p className="text-xs text-neutral-500">{subValue}</p>}
        </div>
      </div>
    </div>
  )
}

// File component
function FileCard({ file }: { file: ProjectFile }) {
  const typeConfig = fileTypeConfig[file.type]
  const Icon = typeConfig.icon

  return (
    <div className="group relative overflow-hidden bg-white border border-neutral-200 rounded-xl p-4 hover:shadow-lg hover:border-neutral-300 transition-all duration-300">
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-center gap-4">
        <div className={cn(
          'h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110',
          typeConfig.bg
        )}>
          <Icon className={cn('h-6 w-6', typeConfig.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-neutral-900 truncate group-hover:text-brand-600 transition-colors">
            {file.name}
          </p>
          <p className="text-sm text-neutral-500">
            {file.size} • {file.uploadedBy} • {file.uploadedAt}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Download className="h-4 w-4" />}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          Download
        </Button>
      </div>
    </div>
  )
}

// Comment component
function CommentBubble({ comment, isClient }: { comment: ProjectComment; isClient: boolean }) {
  return (
    <div className={cn(
      'flex gap-3',
      isClient ? 'flex-row-reverse' : ''
    )}>
      {/* Avatar */}
      <div className={cn(
        'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-sm shadow-md',
        isClient
          ? 'bg-gradient-to-br from-brand-500 to-purple-600 text-white'
          : 'bg-gradient-to-br from-neutral-600 to-neutral-800 text-white'
      )}>
        {comment.author.avatar || comment.author.name.split(' ').map(n => n[0]).join('')}
      </div>

      {/* Message */}
      <div className={cn(
        'flex-1 max-w-lg',
        isClient ? 'text-right' : ''
      )}>
        <div className={cn(
          'inline-block rounded-2xl px-4 py-3 shadow-sm',
          isClient
            ? 'bg-gradient-to-br from-brand-500 to-brand-600 text-white rounded-tr-sm'
            : 'bg-white border border-neutral-200 text-neutral-800 rounded-tl-sm'
        )}>
          <p className="text-sm leading-relaxed">{comment.content}</p>
        </div>
        <p className={cn(
          'text-xs text-neutral-500 mt-1.5 flex items-center gap-1',
          isClient ? 'justify-end' : ''
        )}>
          <span className="font-medium">{comment.author.name}</span>
          <span>•</span>
          <span>{new Date(comment.createdAt).toLocaleString()}</span>
        </p>
      </div>
    </div>
  )
}

export function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const { currentProject, fetchProject, approveProject, rejectProject, submitForApproval, addMilestone, updateMilestone, deleteMilestone, addProjectComment, attachDocument, detachDocument, isLoading } = useProjectStore()
  const { documents: availableDocuments, fetchDocuments } = useDocumentStore()
  const isManager = user?.role === 'manager' || user?.role === 'admin'
  const [isSendingComment, setIsSendingComment] = useState(false)

  // Fetch project on mount
  useEffect(() => {
    if (id) {
      fetchProject(id);
    }
  }, [id, fetchProject]);

  // Use currentProject from store (has full details including comments)
  const project = currentProject;

  const [newComment, setNewComment] = useState('')
  const [activeTab, setActiveTab] = useState<'overview' | 'milestones' | 'files' | 'comments'>('overview')

  // Approval/Rejection modal states
  const [showApproveModal, setShowApproveModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  // Milestone modal states
  const [showMilestoneModal, setShowMilestoneModal] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState<string | null>(null) // ID of milestone being edited
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [milestoneDescription, setMilestoneDescription] = useState('')
  const [milestoneDueDate, setMilestoneDueDate] = useState('')
  const [milestoneStatus, setMilestoneStatus] = useState<'pending' | 'in_progress' | 'completed'>('pending')

  // Attach document modal states
  const [showAttachDocumentModal, setShowAttachDocumentModal] = useState(false)
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null)
  const [isAttaching, setIsAttaching] = useState(false)

  // Calculate progress (must be before conditional returns to follow hooks rules)
  const milestones = project?.milestones || []
  const completedMilestones = milestones.filter(m => m.status === 'completed').length
  const totalMilestones = milestones.length
  const progressPercentage = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0
  const { count: animatedProgress, ref: progressRef } = useCountUp(progressPercentage, 1500)

  // If loading - show loading state
  if (isLoading && !project) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600" />
      </div>
    );
  }

  // If project not found - redirect to list
  if (!project) {
    return <Navigate to="/projects" replace />
  }

  const currentStatus = statusConfig[project.status]
  const StatusIcon = currentStatus.icon

  const handleSendComment = async () => {
    if (!newComment.trim() || !project) return
    setIsSendingComment(true)
    try {
      await addProjectComment(project.id, newComment.trim(), true)
      toast.success('Comment added.')
      setNewComment('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to send comment')
    } finally {
      setIsSendingComment(false)
    }
  }

  // Approve project handler
  const handleApprove = async () => {
    if (!user) return
    setIsProcessing(true)
    try {
      approveProject(project.id, user.id, user.displayName)
      toast.success(`Project "${project.name}" approved and is now active.`)
      setShowApproveModal(false)
    } catch (error) {
      toast.error('Failed to approve project')
    } finally {
      setIsProcessing(false)
    }
  }

  // Reject project handler
  const handleReject = async () => {
    if (!user || !rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }
    setIsProcessing(true)
    try {
      rejectProject(project.id, user.id, rejectionReason.trim())
      toast.success(`Project "${project.name}" has been rejected.`)
      setShowRejectModal(false)
      setRejectionReason('')
    } catch (error) {
      toast.error('Failed to reject project')
    } finally {
      setIsProcessing(false)
    }
  }

  // Submit for approval (client action)
  const handleSubmitForApproval = () => {
    submitForApproval(project.id)
    toast.success('Project submitted for manager approval')
  }

  // Milestone handlers
  const handleOpenAddMilestone = () => {
    setEditingMilestone(null)
    setMilestoneTitle('')
    setMilestoneDescription('')
    setMilestoneDueDate('')
    setMilestoneStatus('pending')
    setShowMilestoneModal(true)
  }

  const handleOpenEditMilestone = (milestoneId: string) => {
    const milestone = milestones.find(m => m.id === milestoneId)
    if (!milestone) return
    setEditingMilestone(milestoneId)
    setMilestoneTitle(milestone.title)
    setMilestoneDescription(milestone.description || '')
    setMilestoneDueDate(milestone.dueDate)
    setMilestoneStatus(milestone.status === 'overdue' ? 'pending' : milestone.status)
    setShowMilestoneModal(true)
  }

  const handleSaveMilestone = () => {
    if (!milestoneTitle.trim() || !milestoneDueDate) {
      toast.error('Please fill in title and due date')
      return
    }

    if (editingMilestone) {
      // Update existing milestone
      updateMilestone(project.id, editingMilestone, {
        title: milestoneTitle.trim(),
        description: milestoneDescription.trim() || undefined,
        dueDate: milestoneDueDate,
        status: milestoneStatus,
        completedAt: milestoneStatus === 'completed' ? new Date().toISOString() : undefined,
      })
      toast.success('Milestone updated')
    } else {
      // Add new milestone
      addMilestone(project.id, {
        title: milestoneTitle.trim(),
        description: milestoneDescription.trim() || undefined,
        dueDate: milestoneDueDate,
        status: milestoneStatus,
        completedAt: milestoneStatus === 'completed' ? new Date().toISOString() : undefined,
      })
      toast.success('Milestone added')
    }

    setShowMilestoneModal(false)
    resetMilestoneForm()
  }

  const handleDeleteMilestone = (milestoneId: string) => {
    deleteMilestone(project.id, milestoneId)
    toast.success('Milestone deleted')
  }

  const handleQuickStatusChange = (milestoneId: string, newStatus: 'pending' | 'in_progress' | 'completed') => {
    updateMilestone(project.id, milestoneId, {
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined,
    })
    toast.success(`Milestone marked as ${newStatus.replace('_', ' ')}`)
  }

  const resetMilestoneForm = () => {
    setEditingMilestone(null)
    setMilestoneTitle('')
    setMilestoneDescription('')
    setMilestoneDueDate('')
    setMilestoneStatus('pending')
  }

  // Document attachment handlers
  const handleOpenAttachDocument = async () => {
    await fetchDocuments()
    setShowAttachDocumentModal(true)
  }

  const handleAttachDocument = async () => {
    if (!selectedDocumentId || !project) return
    setIsAttaching(true)
    try {
      await attachDocument(project.id, selectedDocumentId)
      toast.success('Document attached to project')
      setShowAttachDocumentModal(false)
      setSelectedDocumentId(null)
    } catch (error: any) {
      toast.error(error.message || 'Failed to attach document')
    } finally {
      setIsAttaching(false)
    }
  }

  const handleDetachDocument = async (documentId: string) => {
    if (!project) return
    try {
      await detachDocument(project.id, documentId)
      toast.success('Document detached from project')
    } catch (error: any) {
      toast.error(error.message || 'Failed to detach document')
    }
  }

  // Filter available documents (exclude already attached)
  const attachedDocIds = new Set(project?.documents?.map(d => d.documentId) || [])
  const documentsToAttach = availableDocuments.filter(d => !attachedDocIds.has(d.id))

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'milestones', label: 'Milestones', icon: ListChecks },
    { id: 'files', label: 'Files', icon: FolderOpen },
    { id: 'comments', label: 'Discussion', icon: MessagesSquare },
  ]

  return (
    <div className="space-y-6">
      {/* Gradient header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 rounded-2xl p-6 md:p-8">
        {/* Background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className={cn(
            'absolute -top-1/2 -right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 bg-gradient-to-br',
            currentStatus.gradient
          )} />
          <div className="absolute -bottom-1/2 -left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        </div>

        <div className="relative z-10">
          {/* Back button */}
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition-colors mb-6 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to projects
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              {/* Status badge */}
              <div className={cn(
                'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium mb-4',
                currentStatus.bg,
                currentStatus.color
              )}>
                <StatusIcon className="h-4 w-4" />
                {currentStatus.label}
              </div>

              {/* Project name */}
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {project.name}
              </h1>
              <p className="text-neutral-400 flex items-center gap-2">
                <span className="font-mono">{project.id}</span>
                <span>•</span>
                <span>{project.clientName}</span>
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3">
              {/* Manager approval buttons for pending projects */}
              {isManager && project.status === 'pending_approval' && (
                <>
                  <Button
                    onClick={() => setShowApproveModal(true)}
                    leftIcon={<Check className="h-4 w-4" />}
                    className="bg-green-500 hover:bg-green-600 text-white"
                  >
                    Approve
                  </Button>
                  <Button
                    onClick={() => setShowRejectModal(true)}
                    variant="outline"
                    leftIcon={<X className="h-4 w-4" />}
                    className="bg-white/10 border-white/20 text-white hover:bg-red-500/20 hover:border-red-500/50"
                  >
                    Reject
                  </Button>
                </>
              )}

              {/* Client submit for approval button */}
              {!isManager && project.status === 'draft' && (
                <Button
                  onClick={handleSubmitForApproval}
                  leftIcon={<Send className="h-4 w-4" />}
                  className="bg-white text-brand-600 hover:bg-brand-50"
                >
                  Submit for Approval
                </Button>
              )}

              {/* Options menu for managers */}
              {isManager && project.status !== 'pending_approval' && (
                <Button
                  variant="outline"
                  leftIcon={<MoreVertical className="h-4 w-4" />}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  Options
                </Button>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div ref={progressRef} className="mt-8 bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-brand-400" />
                <span className="font-medium text-white">Overall Progress</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-neutral-400">
                  <span className="text-white font-semibold">{completedMilestones}</span> of {milestones.length} milestones
                </span>
                <span className={cn(
                  'text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent',
                  currentStatus.gradient
                )}>
                  {animatedProgress}%
                </span>
              </div>
            </div>
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r shadow-lg',
                  currentStatus.gradient
                )}
                style={{ width: `${animatedProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-3 text-sm text-neutral-400">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Started {project.startDate ? new Date(project.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not started'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Flag className="h-4 w-4" />
                <span>Due {project.targetEndDate ? new Date(project.targetEndDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No deadline'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs with icons */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <nav className="flex">
          {tabs.map((tab, index) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-all relative',
                  activeTab === tab.id
                    ? 'text-brand-600 bg-brand-50/50'
                    : 'text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50',
                  index !== 0 && 'border-l border-neutral-100'
                )}
              >
                <Icon className={cn(
                  'h-4 w-4 transition-transform',
                  activeTab === tab.id && 'scale-110'
                )} />
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-500 to-purple-600" />
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-neutral-100">
                <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-brand-500" />
                  Project Description
                </h3>
              </div>
              <div className="p-6">
                <p className="text-neutral-700 leading-relaxed">{project.description}</p>
              </div>
            </div>

            {/* Timeline preview */}
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
                <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
                  <Target className="h-5 w-5 text-brand-500" />
                  Milestone Timeline
                </h3>
                <button
                  onClick={() => setActiveTab('milestones')}
                  className="text-sm text-brand-600 hover:text-brand-700 font-medium"
                >
                  View all →
                </button>
              </div>
              <div className="p-6">
                <div className="relative">
                  {milestones.slice(0, 4).map((milestone, index) => {
                    const config = milestoneStatusConfig[milestone.status]
                    return (
                      <div key={milestone.id} className="relative flex gap-4 pb-8 last:pb-0">
                        {/* Vertical line */}
                        {index < 3 && (
                          <div className={cn(
                            'absolute left-5 top-12 w-0.5 h-[calc(100%-2rem)]',
                            config.lineColor
                          )} />
                        )}
                        {/* Status icon */}
                        <MilestoneIcon status={milestone.status} />
                        {/* Content */}
                        <div className="flex-1 pt-1">
                          <p className={cn(
                            'font-medium',
                            milestone.status === 'completed' ? 'text-neutral-500' : 'text-neutral-900'
                          )}>
                            {milestone.title}
                          </p>
                          <p className="text-sm text-neutral-500 mt-0.5">
                            {milestone.completedAt
                              ? `✓ Completed ${new Date(milestone.completedAt).toLocaleDateString()}`
                              : `Due ${new Date(milestone.dueDate).toLocaleDateString()}`
                            }
                          </p>
                        </div>
                        {/* Status badge */}
                        <Badge
                          variant={
                            milestone.status === 'completed' ? 'success' :
                            milestone.status === 'in_progress' ? 'info' :
                            milestone.status === 'overdue' ? 'danger' : 'neutral'
                          }
                          size="sm"
                        >
                          {milestone.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Project details */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-neutral-500 uppercase tracking-wider px-1">
                Project Details
              </h4>
              <DetailCard
                icon={User}
                label="Account Manager"
                value={project.managerName || 'Pending approval'}
                gradient="from-blue-500 to-cyan-600"
              />
              <DetailCard
                icon={Briefcase}
                label="Client"
                value={project.clientName}
                gradient="from-purple-500 to-violet-600"
              />
              <DetailCard
                icon={Calendar}
                label="Timeline"
                value={project.startDate && project.targetEndDate
                  ? `${new Date(project.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(project.targetEndDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                  : 'Not set'}
                subValue={project.startDate ? new Date(project.startDate).getFullYear().toString() : undefined}
                gradient="from-green-500 to-emerald-600"
              />
              {project.budget && (
                <DetailCard
                  icon={Target}
                  label="Budget"
                  value={project.budget}
                  gradient="from-amber-500 to-orange-600"
                />
              )}
            </div>

            {/* Project Status Info (for rejected or special states) */}
            {project.status === 'rejected' && project.rejectionReason && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <h4 className="font-semibold text-red-700 flex items-center gap-2 mb-2">
                  <XCircle className="h-5 w-5" />
                  Rejection Reason
                </h4>
                <p className="text-sm text-red-600">{project.rejectionReason}</p>
                {project.rejectedAt && (
                  <p className="text-xs text-red-500 mt-2">
                    Rejected on {formatDate(project.rejectedAt)}
                  </p>
                )}
              </div>
            )}

            {project.status === 'pending_approval' && project.submittedAt && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <h4 className="font-semibold text-amber-700 flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5" />
                  Awaiting Approval
                </h4>
                <p className="text-sm text-amber-600">
                  Submitted for manager review on {formatDate(project.submittedAt)}
                </p>
              </div>
            )}

            {/* Tags */}
            {project.tags && project.tags.length > 0 && (
              <div className="bg-white border border-neutral-200 rounded-xl p-4">
                <h4 className="font-semibold text-neutral-900 flex items-center gap-2 mb-3">
                  <Flag className="h-5 w-5 text-brand-500" />
                  Tags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag, i) => (
                    <Badge key={i} variant="neutral" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Activity placeholder */}
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
                <h4 className="font-semibold text-neutral-900 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  Recent Activity
                </h4>
              </div>
              <div className="p-4 text-center text-neutral-500 text-sm">
                <p>Activity tracking coming soon</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'milestones' && (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
            <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-brand-500" />
              All Milestones ({milestones.length})
            </h3>
            {isManager && (project.status === 'draft' || project.status === 'active') && (
              <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenAddMilestone}>
                Add milestone
              </Button>
            )}
          </div>
          <div className="p-6">
            {milestones.length === 0 ? (
              <div className="text-center py-12">
                <Target className="h-12 w-12 text-neutral-300 mx-auto mb-3" />
                <p className="font-medium text-neutral-600">No milestones yet</p>
                <p className="text-sm text-neutral-500 mt-1 mb-4">
                  {isManager ? 'Add milestones to track project progress' : 'Project milestones will appear here'}
                </p>
                {isManager && (project.status === 'draft' || project.status === 'active') && (
                  <Button size="sm" onClick={handleOpenAddMilestone} leftIcon={<Plus className="h-4 w-4" />}>
                    Add first milestone
                  </Button>
                )}
              </div>
            ) : (
            <div className="relative">
              {milestones.map((milestone, index) => {
                const config = milestoneStatusConfig[milestone.status]
                return (
                  <div key={milestone.id} className="group relative flex gap-6 pb-8 last:pb-0">
                    {/* Vertical line */}
                    {index < milestones.length - 1 && (
                      <div className={cn(
                        'absolute left-5 top-12 w-0.5 h-[calc(100%-2rem)]',
                        config.lineColor
                      )} />
                    )}
                    {/* Status icon - clickable for quick status change (managers only) */}
                    <div
                      className={isManager && project.status === 'active' ? 'cursor-pointer' : ''}
                      onClick={() => {
                        if (!isManager || project.status !== 'active') return
                        // Cycle through statuses: pending -> in_progress -> completed -> pending
                        const nextStatus = milestone.status === 'pending' ? 'in_progress'
                          : milestone.status === 'in_progress' ? 'completed'
                          : 'pending'
                        handleQuickStatusChange(milestone.id, nextStatus)
                      }}
                      title={isManager && project.status === 'active' ? 'Click to change status' : undefined}
                    >
                      <MilestoneIcon status={milestone.status} />
                    </div>
                    {/* Content */}
                    <div className="flex-1 bg-neutral-50 rounded-xl p-4 group-hover:bg-neutral-100 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className={cn(
                            'font-semibold',
                            milestone.status === 'completed' ? 'text-neutral-500 line-through' : 'text-neutral-900'
                          )}>
                            {milestone.title}
                          </p>
                          {milestone.description && (
                            <p className="text-sm text-neutral-500 mt-1">{milestone.description}</p>
                          )}
                          <p className="text-sm text-neutral-400 mt-2 flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {milestone.completedAt
                              ? `Completed ${new Date(milestone.completedAt).toLocaleDateString()}`
                              : `Due ${new Date(milestone.dueDate).toLocaleDateString()}`
                            }
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              milestone.status === 'completed' ? 'success' :
                              milestone.status === 'in_progress' ? 'info' :
                              milestone.status === 'overdue' ? 'danger' : 'neutral'
                            }
                          >
                            {milestone.status.replace('_', ' ')}
                          </Badge>
                          {/* Edit/Delete buttons - visible on hover (managers only) */}
                          {isManager && (project.status === 'draft' || project.status === 'active') && (
                            <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleOpenEditMilestone(milestone.id)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handleDeleteMilestone(milestone.id)}
                              >
                                Delete
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'files' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-neutral-900">Project Files</h3>
              <p className="text-sm text-neutral-500">{project.documents?.length || 0} documents attached</p>
            </div>
            {!isManager && (
              <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenAttachDocument}>
                Attach document
              </Button>
            )}
          </div>
          {project.documents && project.documents.length > 0 ? (
            <div className="grid gap-3">
              {project.documents.map((doc) => (
                <div key={doc.documentId} className="group bg-white border border-neutral-200 rounded-xl p-4 hover:shadow-lg hover:border-neutral-300 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-blue-50">
                      <FileText className="h-6 w-6 text-blue-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-900 truncate">{doc.title}</p>
                      <p className="text-sm text-neutral-500">Added {formatDate(doc.addedAt)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" leftIcon={<Download className="h-4 w-4" />}>
                        View
                      </Button>
                      {!isManager && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-600 hover:bg-red-50 transition-opacity"
                          onClick={() => handleDetachDocument(doc.documentId)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
              <FolderOpen className="h-12 w-12 text-neutral-300 mx-auto mb-3" />
              <p className="font-medium text-neutral-600">No documents attached</p>
              <p className="text-sm text-neutral-500 mt-1">
                {isManager ? 'Client documents will appear here' : 'Attach documents to share with your manager'}
              </p>
              {!isManager && (
                <Button size="sm" className="mt-4" onClick={handleOpenAttachDocument} leftIcon={<Plus className="h-4 w-4" />}>
                  Attach first document
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'comments' && (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-neutral-100">
            <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
              <MessagesSquare className="h-5 w-5 text-brand-500" />
              Project Discussion ({project.comments?.length || 0} messages)
            </h3>
          </div>
          <div className="p-6 max-h-96 overflow-y-auto space-y-4">
            {project.comments && project.comments.length > 0 ? (
              project.comments.map((comment) => (
                <CommentBubble
                  key={comment.id}
                  comment={{
                    ...comment,
                    author: {
                      name: comment.authorName || 'Unknown',
                      avatar: undefined,
                    },
                  }}
                  isClient={comment.authorId === user?.id}
                />
              ))
            ) : (
              <div className="text-center py-8 text-neutral-500">
                <MessagesSquare className="h-12 w-12 mx-auto mb-3 text-neutral-300" />
                <p>No messages yet</p>
                <p className="text-sm mt-1">Start the conversation by sending a message below</p>
              </div>
            )}
          </div>
          <div className="p-4 border-t border-neutral-200 bg-neutral-50">
            <div className="flex gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold shadow-md flex-shrink-0">
                {user?.displayName?.split(' ').map((n: string) => n[0]).join('') || 'U'}
              </div>
              <div className="flex-1 flex gap-2">
                <Input
                  placeholder="Write a message..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !isSendingComment && handleSendComment()}
                  className="flex-1"
                  disabled={isSendingComment}
                />
                <Button
                  onClick={handleSendComment}
                  leftIcon={<Send className="h-4 w-4" />}
                  disabled={!newComment.trim() || isSendingComment}
                  loading={isSendingComment}
                >
                  Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approve Modal */}
      <Modal
        open={showApproveModal}
        onOpenChange={setShowApproveModal}
        title="Approve Project"
      >
        <div className="space-y-4">
          <p className="text-neutral-600">
            Are you sure you want to approve the project <strong>"{project.name}"</strong>?
          </p>
          <p className="text-sm text-neutral-500">
            This will activate the project and assign you as the account manager. The client will be notified.
          </p>
          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowApproveModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleApprove}
              loading={isProcessing}
              leftIcon={<Check className="h-4 w-4" />}
              className="bg-green-500 hover:bg-green-600"
            >
              Approve Project
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        open={showRejectModal}
        onOpenChange={setShowRejectModal}
        title="Reject Project"
      >
        <div className="space-y-4">
          <p className="text-neutral-600">
            Please provide a reason for rejecting <strong>"{project.name}"</strong>.
          </p>
          <Textarea
            label="Rejection Reason"
            placeholder="Explain why this project is being rejected and what the client can do to improve it..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
            required
          />
          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowRejectModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              loading={isProcessing}
              disabled={!rejectionReason.trim()}
              leftIcon={<X className="h-4 w-4" />}
              variant="danger"
            >
              Reject Project
            </Button>
          </div>
        </div>
      </Modal>

      {/* Milestone Modal */}
      <Modal
        open={showMilestoneModal}
        onOpenChange={(open) => {
          setShowMilestoneModal(open)
          if (!open) resetMilestoneForm()
        }}
        title={editingMilestone ? 'Edit Milestone' : 'Add Milestone'}
      >
        <div className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g., Discovery & Research"
            value={milestoneTitle}
            onChange={(e) => setMilestoneTitle(e.target.value)}
            required
          />
          <Textarea
            label="Description (optional)"
            placeholder="Describe what this milestone involves..."
            value={milestoneDescription}
            onChange={(e) => setMilestoneDescription(e.target.value)}
            rows={3}
          />
          <Input
            label="Due Date"
            type="date"
            value={milestoneDueDate}
            onChange={(e) => setMilestoneDueDate(e.target.value)}
            required
          />
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Status</label>
            <div className="flex gap-2">
              {(['pending', 'in_progress', 'completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setMilestoneStatus(status)}
                  className={cn(
                    'flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all border-2',
                    milestoneStatus === status
                      ? status === 'completed'
                        ? 'bg-green-50 border-green-500 text-green-700'
                        : status === 'in_progress'
                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                        : 'bg-neutral-100 border-neutral-500 text-neutral-700'
                      : 'bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300'
                  )}
                >
                  {status.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowMilestoneModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveMilestone}
              disabled={!milestoneTitle.trim() || !milestoneDueDate}
            >
              {editingMilestone ? 'Save Changes' : 'Add Milestone'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Attach Document Modal */}
      <Modal
        open={showAttachDocumentModal}
        onOpenChange={(open) => {
          setShowAttachDocumentModal(open)
          if (!open) setSelectedDocumentId(null)
        }}
        title="Attach Document to Project"
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Select a document from your library to attach to this project.
          </p>
          {documentsToAttach.length > 0 ? (
            <div className="max-h-64 overflow-y-auto space-y-2">
              {documentsToAttach.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocumentId(doc.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left',
                    selectedDocumentId === doc.id
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-neutral-200 hover:border-neutral-300 bg-white'
                  )}
                >
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center bg-blue-50">
                    <FileText className="h-5 w-5 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-neutral-900 truncate">{doc.title}</p>
                    <p className="text-xs text-neutral-500">{doc.category} • {formatDate(doc.createdAt)}</p>
                  </div>
                  {selectedDocumentId === doc.id && (
                    <CheckCircle className="h-5 w-5 text-brand-500 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-neutral-50 rounded-lg border border-dashed border-neutral-200">
              <FolderOpen className="h-10 w-10 text-neutral-300 mx-auto mb-2" />
              <p className="text-neutral-600">No documents available</p>
              <p className="text-sm text-neutral-500 mt-1">
                Upload documents first in the Documents section
              </p>
            </div>
          )}
          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowAttachDocumentModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAttachDocument}
              disabled={!selectedDocumentId || isAttaching}
              loading={isAttaching}
            >
              Attach Document
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
