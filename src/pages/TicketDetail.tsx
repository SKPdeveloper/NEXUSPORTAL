import React, { useState, useEffect, useRef } from 'react'
import { Link, useParams, useNavigate, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useTicketStore } from '@/stores/ticketStore'
import { api } from '@/services/api'
import { toast } from '@/stores/uiStore'
import { cn, formatDate, formatRelativeTime, getSlaRemaining } from '@/lib/utils'
import {
  Button,
  Avatar,
  Badge,
  TicketStatusBadge,
  TicketPriorityBadge,
  ConfirmDialog,
} from '@/components/ui'
import { RichTextEditor, RichTextContent } from '@/components/ui/RichTextEditor'
import {
  ArrowLeft,
  Paperclip,
  Clock,
  User,
  Tag,
  AlertCircle,
  CheckCircle,
  Lock,
  Send,
  MoreVertical,
  ExternalLink,
  MessageSquare,
  Zap,
  Calendar,
  Building,
  Mail,
  History,
  ChevronRight,
  Flame,
  Activity,
  Timer,
  FileText,
  Download,
  Eye,
  Edit3,
  Trash2,
  X,
  Check,
  Upload,
  Loader2,
} from 'lucide-react'
import type { Ticket, TicketComment, TicketStatus, TicketPriority } from '@/types'

// Priority config
const priorityConfig: Record<TicketPriority, { icon: React.ElementType; color: string; bg: string; gradient: string }> = {
  urgent: { icon: Flame, color: 'text-red-600', bg: 'bg-red-100', gradient: 'from-red-500 to-rose-600' },
  high: { icon: Zap, color: 'text-amber-600', bg: 'bg-amber-100', gradient: 'from-amber-500 to-orange-600' },
  normal: { icon: Activity, color: 'text-blue-600', bg: 'bg-blue-100', gradient: 'from-blue-500 to-cyan-600' },
  low: { icon: Clock, color: 'text-neutral-500', bg: 'bg-neutral-100', gradient: 'from-neutral-400 to-neutral-500' },
}

// Mock data
const mockTicket: Ticket = {
  id: '1',
  number: 'TKT-0042',
  subject: 'Transaction not categorized correctly',
  description: `<p>Hi team,</p>
<p>I noticed that a transaction from April 12 was not categorized correctly. It shows as "Other" but should be "Groceries".</p>
<p>The transaction details:</p>
<ul>
<li>Amount: $54.32</li>
<li>Merchant: Whole Foods Market</li>
<li>Date: April 12, 2026</li>
</ul>
<p>I've tried to manually recategorize it but the change doesn't save. Can you help?</p>`,
  status: 'in_progress',
  priority: 'high',
  category: 'technical',
  clientId: '1',
  clientName: 'John Doe',
  clientEmail: 'john@example.com',
  companyName: 'Acme Corp',
  assignedToId: '2',
  assignedToName: 'Alex M.',
  createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  slaPaused: false,
  attachments: [
    {
      id: 'a1',
      fileName: 'screenshot.png',
      fileType: 'image/png',
      fileSize: 245000,
      url: '#',
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  comments: [
    {
      id: 'c1',
      ticketId: '1',
      authorId: '2',
      authorName: 'Alex M.',
      authorRole: 'manager',
      content: `<p>Hi John,</p>
<p>Thanks for reporting this. I can see the issue in our system. It looks like the merchant mapping for Whole Foods was recently updated and your transaction slipped through.</p>
<p>I've manually fixed this transaction and updated our categorization rules to prevent this from happening again.</p>
<p>Could you please check if the category now shows correctly on your end?</p>`,
      isInternal: false,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      attachments: [],
    },
    {
      id: 'c2',
      ticketId: '1',
      authorId: '2',
      authorName: 'Alex M.',
      authorRole: 'manager',
      content: `<p>Also checked for similar issues in the user's account - found 2 more transactions that need fixing.</p>`,
      isInternal: true,
      createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
      attachments: [],
    },
    {
      id: 'c3',
      ticketId: '1',
      authorId: '1',
      authorName: 'John Doe',
      authorRole: 'client',
      content: `<p>Yes! It shows correctly now. Thank you so much for the quick fix!</p>
<p>One more thing - could you check if there are any other transactions that might have the same issue?</p>`,
      isInternal: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      attachments: [],
    },
  ],
}

const statusHistory = [
  { status: 'open', date: mockTicket.createdAt, by: 'John Doe' },
  {
    status: 'in_progress',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    by: 'Alex M.',
  },
]

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { currentTicket, fetchTicket, addComment, updateComment, deleteComment, uploadAttachments, deleteAttachment, updateTicket, isLoading } = useTicketStore()

  const [replyContent, setReplyContent] = useState('')
  const [isInternalNote, setIsInternalNote] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [showResolveDialog, setShowResolveDialog] = useState(false)
  const [isResolving, setIsResolving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch ticket on mount
  useEffect(() => {
    if (id) {
      fetchTicket(id)
    }
  }, [id, fetchTicket])

  // Show loading state
  if (isLoading && !currentTicket) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-neutral-500">Loading ticket...</div>
      </div>
    )
  }

  // Use currentTicket from store, fallback to mockTicket for demo
  const ticket = currentTicket || mockTicket

  const isManager = user?.role === 'manager' || user?.role === 'admin'
  const isClient = user?.role === 'client'

  // Filter comments - clients don't see internal notes
  const visibleComments = ticket.comments.filter(
    (c) => isManager || !c.isInternal
  )

  const slaInfo = getSlaRemaining(ticket.slaDeadline, ticket.slaPaused)
  const PriorityIcon = priorityConfig[ticket.priority].icon

  const handleSendReply = async () => {
    if (!replyContent.trim() || replyContent === '<p></p>') {
      return
    }

    // Don't allow sending if using mock ticket
    if (!currentTicket) {
      toast.error('Ticket not loaded. Please refresh the page.')
      return
    }

    setIsSending(true)
    try {
      await addComment(currentTicket.id, replyContent, isInternalNote)
      toast.success(isInternalNote ? 'Note added.' : 'Reply sent.')
      setReplyContent('')
    } catch (err: any) {
      console.error('Send reply error:', err)
      toast.error(err?.message || "Couldn't send your reply. Try again.")
    } finally {
      setIsSending(false)
    }
  }

  const handleResolve = async () => {
    if (!currentTicket) {
      toast.error('Ticket not loaded.')
      return
    }
    setIsResolving(true)
    try {
      await updateTicket(currentTicket.id, { status: 'resolved' })
      toast.success('Ticket marked as resolved.')
      setShowResolveDialog(false)
    } catch (err: any) {
      console.error('Resolve error:', err)
      toast.error(err?.message || 'Failed to resolve ticket.')
    } finally {
      setIsResolving(false)
    }
  }

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (!currentTicket) {
      toast.error('Ticket not loaded.')
      return
    }
    try {
      await updateTicket(currentTicket.id, { status: newStatus })
      toast.success(`Ticket status changed to ${newStatus.replace('_', ' ')}.`)
    } catch (err: any) {
      console.error('Status change error:', err)
      toast.error(err?.message || 'Failed to change status.')
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentTicket || !e.target.files?.length) return

    const files = Array.from(e.target.files)
    setIsUploading(true)
    try {
      await uploadAttachments(currentTicket.id, files)
      toast.success(`${files.length} file(s) uploaded.`)
    } catch (err: any) {
      console.error('Upload error:', err)
      toast.error(err?.message || 'Failed to upload files.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDeleteAttachment = async (attachmentId: string) => {
    if (!currentTicket) return
    try {
      await deleteAttachment(currentTicket.id, attachmentId)
      toast.success('Attachment deleted.')
    } catch (err: any) {
      toast.error('Failed to delete attachment.')
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Back button */}
      <Link
        to="/tickets"
        className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-brand-600 mb-6 group transition-colors"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to tickets
      </Link>

      {/* Header Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-white to-neutral-50 rounded-2xl border border-neutral-200 p-6 lg:p-8 mb-6 shadow-sm">
        {/* Priority indicator */}
        <div className={cn(
          "absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-gradient-to-b",
          priorityConfig[ticket.priority].gradient
        )} />

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pl-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-sm font-mono text-neutral-500 bg-neutral-100 px-3 py-1 rounded-lg">
                {ticket.number}
              </span>
              <TicketStatusBadge status={ticket.status} />
              <TicketPriorityBadge priority={ticket.priority} />
              {ticket.priority === 'urgent' && (
                <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-100 px-2.5 py-1 rounded-full animate-pulse">
                  <Flame className="h-3 w-3" />
                  Urgent Priority
                </span>
              )}
            </div>

            <h1 className="text-2xl lg:text-3xl font-bold text-neutral-900 mb-2">
              {ticket.subject}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-500">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                Created {formatRelativeTime(ticket.createdAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                Updated {formatRelativeTime(ticket.updatedAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4" />
                {visibleComments.length} comments
              </span>
            </div>
          </div>

          {isManager && (
            <div className="flex items-center gap-2 flex-shrink-0">
              {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                <>
                  {ticket.status === 'open' && (
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange('in_progress')}
                      leftIcon={<Zap className="h-4 w-4" />}
                    >
                      Take ticket
                    </Button>
                  )}
                  {ticket.status === 'in_progress' && (
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange('awaiting_client')}
                      leftIcon={<Clock className="h-4 w-4" />}
                    >
                      Waiting on client
                    </Button>
                  )}
                  <Button
                    onClick={() => setShowResolveDialog(true)}
                    leftIcon={<CheckCircle className="h-4 w-4" />}
                    className="bg-success-500 hover:bg-success-600"
                  >
                    Resolve
                  </Button>
                </>
              )}
              <button className="p-2.5 text-neutral-400 hover:text-neutral-600 rounded-xl hover:bg-neutral-100 transition-colors">
                <MoreVertical className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Original description */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4 mb-5">
              <Avatar name={ticket.clientName} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-neutral-900">
                    {ticket.clientName}
                  </span>
                  <Badge variant="neutral" size="sm">
                    Client
                  </Badge>
                </div>
                <p className="text-sm text-neutral-500">
                  {formatDate(ticket.createdAt, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
            </div>

            <div className="prose prose-neutral max-w-none">
              <RichTextContent content={ticket.description} />
            </div>

            {/* Attachments section - завжди показуємо для можливості завантаження */}
            <div className="mt-6 pt-5 border-t border-neutral-100">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                  <Paperclip className="h-4 w-4" />
                  Attachments ({ticket.attachments.length})
                </p>
                {currentTicket && ticket.status !== 'closed' && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.zip,.rar"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="ticket-file-upload"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      loading={isUploading}
                      leftIcon={<Upload className="h-4 w-4" />}
                    >
                      Upload
                    </Button>
                  </>
                )}
              </div>
              {ticket.attachments.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {ticket.attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="group inline-flex items-center gap-3 px-4 py-3 bg-neutral-50 rounded-xl text-sm text-neutral-700 border border-neutral-200"
                    >
                      <a
                        href={currentTicket ? api.getAttachmentUrl(currentTicket.id, attachment.id) : '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 hover:text-brand-700"
                      >
                        <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center border border-neutral-200">
                          <FileText className="h-5 w-5 text-neutral-400" />
                        </div>
                        <div>
                          <p className="font-medium">{attachment.fileName}</p>
                          <p className="text-xs text-neutral-500">{Math.round(attachment.fileSize / 1024)} KB</p>
                        </div>
                        <Download className="h-4 w-4 text-neutral-400" />
                      </a>
                      {currentTicket && ticket.status !== 'closed' && (
                        <button
                          onClick={() => handleDeleteAttachment(attachment.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-500">No attachments yet.</p>
              )}
            </div>
          </div>

          {/* Comments thread */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-brand-500" />
              Conversation ({visibleComments.length})
            </h2>

            <div className="space-y-4">
              {visibleComments.map((comment, index) => (
                <CommentCard
                  key={comment.id}
                  comment={comment}
                  ticketId={ticket.id}
                  isCurrentUser={comment.authorId === user?.id}
                  showInternalBadge={isManager && comment.isInternal}
                  index={index}
                  onUpdate={(commentId, content) => updateComment(ticket.id, commentId, content)}
                  onDelete={(commentId) => deleteComment(ticket.id, commentId)}
                />
              ))}
            </div>
          </div>

          {/* Reply box */}
          {ticket.status !== 'closed' && (
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
              {isManager && (
                <div className="flex items-center gap-2 mb-4">
                  <button
                    onClick={() => setIsInternalNote(false)}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-xl transition-all',
                      !isInternalNote
                        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    )}
                  >
                    Public reply
                  </button>
                  <button
                    onClick={() => setIsInternalNote(true)}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-xl transition-all flex items-center gap-1.5',
                      isInternalNote
                        ? 'bg-warning-500 text-white shadow-lg shadow-warning-500/25'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    )}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Internal note
                  </button>
                </div>
              )}

              <RichTextEditor
                content={replyContent}
                onChange={setReplyContent}
                placeholder={
                  isInternalNote
                    ? 'This note is only visible to managers and admins...'
                    : 'Type your reply...'
                }
                minHeight="120px"
              />

              <div className="flex justify-end mt-4 pt-4 border-t border-neutral-100">
                <Button
                  onClick={handleSendReply}
                  loading={isSending}
                  leftIcon={<Send className="h-4 w-4" />}
                  className="shadow-lg"
                >
                  {isInternalNote ? 'Add note' : 'Send reply'}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* SLA Card */}
          <div className={cn(
            "rounded-2xl p-5 border transition-all",
            slaInfo.urgency === 'critical'
              ? 'bg-gradient-to-br from-red-50 to-white border-red-200'
              : slaInfo.urgency === 'warning'
              ? 'bg-gradient-to-br from-amber-50 to-white border-amber-200'
              : 'bg-gradient-to-br from-green-50 to-white border-green-200'
          )}>
            <div className="flex items-center gap-3 mb-3">
              <div className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center",
                slaInfo.urgency === 'critical'
                  ? 'bg-red-100'
                  : slaInfo.urgency === 'warning'
                  ? 'bg-amber-100'
                  : 'bg-green-100'
              )}>
                <Timer className={cn(
                  "h-5 w-5",
                  slaInfo.urgency === 'critical'
                    ? 'text-red-600'
                    : slaInfo.urgency === 'warning'
                    ? 'text-amber-600'
                    : 'text-green-600'
                )} />
              </div>
              <div>
                <p className="text-sm text-neutral-500">SLA Deadline</p>
                <p className={cn(
                  "font-bold",
                  slaInfo.urgency === 'critical'
                    ? 'text-red-600'
                    : slaInfo.urgency === 'warning'
                    ? 'text-amber-600'
                    : 'text-green-600'
                )}>
                  {slaInfo.text}
                </p>
              </div>
            </div>
            {ticket.slaPaused && (
              <Badge variant="neutral" size="sm">Timer paused</Badge>
            )}
          </div>

          {/* Ticket info */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-neutral-900 mb-4 flex items-center gap-2">
              <Tag className="h-4 w-4 text-brand-500" />
              Details
            </h3>
            <dl className="space-y-4 text-sm">
              <DetailRow icon={User} label="Assigned to" value={ticket.assignedToName || 'Unassigned'} />
              <DetailRow icon={Tag} label="Category" value={ticket.category} />
              <DetailRow icon={Calendar} label="Created" value={formatDate(ticket.createdAt)} />
              <DetailRow icon={Clock} label="Last updated" value={formatRelativeTime(ticket.updatedAt)} />
            </dl>
          </div>

          {/* Client info (manager only) */}
          {isManager && (
            <div className="bg-gradient-to-br from-brand-50 to-white border border-brand-100 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-neutral-900 mb-4 flex items-center gap-2">
                <User className="h-4 w-4 text-brand-500" />
                Client
              </h3>
              <div className="flex items-center gap-3 mb-4">
                <Avatar name={ticket.clientName} size="lg" />
                <div>
                  <p className="font-semibold text-neutral-900">
                    {ticket.clientName}
                  </p>
                  <p className="text-sm text-neutral-500 flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {ticket.clientEmail}
                  </p>
                </div>
              </div>
              {ticket.companyName && (
                <p className="text-sm text-neutral-600 mb-4 flex items-center gap-2">
                  <Building className="h-4 w-4 text-neutral-400" />
                  {ticket.companyName}
                </p>
              )}
              <Link
                to={`/clients/${ticket.clientId}`}
                className="inline-flex items-center gap-2 text-sm text-brand-600 hover:text-brand-700 font-medium group"
              >
                View client account
                <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          )}

          {/* Status history */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-neutral-900 mb-4 flex items-center gap-2">
              <History className="h-4 w-4 text-brand-500" />
              History
            </h3>
            <div className="space-y-4">
              {statusHistory.map((event, index) => (
                <div key={index} className="flex items-start gap-3 text-sm">
                  <div className={cn(
                    "h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0",
                    event.status === 'open' && 'bg-sky-100',
                    event.status === 'in_progress' && 'bg-amber-100',
                    event.status === 'resolved' && 'bg-green-100',
                    event.status === 'awaiting_client' && 'bg-orange-100'
                  )}>
                    {event.status === 'open' && <AlertCircle className="h-4 w-4 text-sky-600" />}
                    {event.status === 'in_progress' && <Activity className="h-4 w-4 text-amber-600" />}
                    {event.status === 'resolved' && <CheckCircle className="h-4 w-4 text-green-600" />}
                    {event.status === 'awaiting_client' && <Clock className="h-4 w-4 text-orange-600" />}
                  </div>
                  <div>
                    <p className="text-neutral-900">
                      Changed to{' '}
                      <span className="font-semibold capitalize">
                        {event.status.replace('_', ' ')}
                      </span>
                    </p>
                    <p className="text-neutral-500 text-xs mt-0.5">
                      {event.by} · {formatRelativeTime(event.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Resolve dialog */}
      <ConfirmDialog
        open={showResolveDialog}
        onOpenChange={setShowResolveDialog}
        title="Resolve this ticket?"
        description={`${ticket.clientName} will be notified that their issue has been resolved. They can reopen it if needed.`}
        confirmLabel="Resolve ticket"
        cancelLabel="Keep open"
        onConfirm={handleResolve}
        loading={isResolving}
      />
    </div>
  )
}

// Detail Row Component
function DetailRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-neutral-400 mt-0.5" />
      <div>
        <dt className="text-neutral-500">{label}</dt>
        <dd className="font-medium text-neutral-900 capitalize">{value.replace('_', ' ')}</dd>
      </div>
    </div>
  )
}

interface CommentCardProps {
  comment: TicketComment
  ticketId: string
  isCurrentUser: boolean
  showInternalBadge: boolean
  index: number
  onUpdate: (commentId: string, content: string) => Promise<void>
  onDelete: (commentId: string) => Promise<void>
}

function CommentCard({ comment, ticketId, isCurrentUser, showInternalBadge, index, onUpdate, onDelete }: CommentCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const isInternal = showInternalBadge && comment.isInternal
  const isSupport = comment.authorRole === 'manager' || comment.authorRole === 'admin'

  const handleSaveEdit = async () => {
    if (!editContent.trim() || editContent === '<p></p>') return
    setIsSubmitting(true)
    try {
      await onUpdate(comment.id, editContent)
      setIsEditing(false)
      toast.success('Comment updated.')
    } catch {
      toast.error('Failed to update comment.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsSubmitting(true)
    try {
      await onDelete(comment.id)
      toast.success('Comment deleted.')
    } catch {
      toast.error('Failed to delete comment.')
    } finally {
      setIsSubmitting(false)
      setShowDeleteConfirm(false)
    }
  }

  const handleCancelEdit = () => {
    setEditContent(comment.content)
    setIsEditing(false)
  }

  return (
    <div
      className={cn(
        'bg-white border rounded-2xl p-5 transition-all hover:shadow-md',
        isInternal
          ? 'border-warning-200 bg-gradient-to-br from-warning-50 to-white'
          : isSupport
          ? 'border-brand-100 bg-gradient-to-br from-brand-50/30 to-white'
          : 'border-neutral-200'
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-start gap-4">
        <Avatar name={comment.authorName} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-neutral-900">
                {comment.authorName}
              </span>
              {isSupport && (
                <Badge variant="default" size="sm" className="bg-brand-500">
                  Support Team
                </Badge>
              )}
              {isInternal && (
                <Badge variant="warning" size="sm" className="flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Internal Note
                </Badge>
              )}
            </div>
            {isCurrentUser && !isEditing && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 text-neutral-400 hover:text-brand-600 hover:bg-neutral-100 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
          <p className="text-sm text-neutral-500 mb-4">
            {formatRelativeTime(comment.createdAt)}
          </p>

          {isEditing ? (
            <div className="space-y-3">
              <RichTextEditor
                content={editContent}
                onChange={setEditContent}
                placeholder="Edit your comment..."
                minHeight="100px"
              />
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleSaveEdit}
                  loading={isSubmitting}
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCancelEdit}
                  leftIcon={<X className="h-4 w-4" />}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="prose prose-neutral prose-sm max-w-none">
              <RichTextContent content={comment.content} />
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete comment?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleDelete}
        loading={isSubmitting}
        variant="danger"
      />
    </div>
  )
}
