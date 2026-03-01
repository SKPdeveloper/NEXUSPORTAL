import { cn } from '@/lib/utils'
import { Button } from './Button'
import {
  Ticket,
  FolderOpen,
  FileText,
  Inbox,
  Search,
  Bell,
  Megaphone,
  Filter,
  type LucideIcon,
} from 'lucide-react'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center',
        className
      )}
    >
      {Icon && (
        <div className="mb-4 p-4 bg-neutral-100 rounded-full">
          <Icon className="h-8 w-8 text-neutral-400" />
        </div>
      )}
      <h3 className="text-lg font-medium text-neutral-900 mb-1">{title}</h3>
      <p className="text-sm text-neutral-500 max-w-sm mb-4">{description}</p>
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  )
}

// Pre-built empty states matching spec
export function EmptyTicketsClient({ onAction }: { onAction: () => void }) {
  return (
    <EmptyState
      icon={Ticket}
      title="No tickets yet."
      description="Have a question or running into something? Open a ticket and we'll help you out."
      action={{ label: 'Open a ticket', onClick: onAction }}
    />
  )
}

export function EmptyTicketsManager() {
  return (
    <EmptyState
      icon={Inbox}
      title="You're all caught up."
      description="No open tickets right now. Enjoy it while it lasts."
    />
  )
}

export function EmptyDocumentsClient({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={FolderOpen}
      title="No documents yet."
      description="Upload contracts, reports, or any files you want to share with your account manager."
      action={onAction ? { label: 'Upload document', onClick: onAction } : undefined}
    />
  )
}

export function EmptyDocumentsManager() {
  return (
    <EmptyState
      icon={FileText}
      title="No documents yet."
      description="Client documents will appear here when they upload them."
    />
  )
}

export function EmptyProjectsClient({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={FolderOpen}
      title="No projects yet."
      description="Create a project to track milestones, set goals, and collaborate with your account manager."
      action={onAction ? { label: 'Create project', onClick: onAction } : undefined}
    />
  )
}

export function EmptyProjectsManager({ onAction }: { onAction: () => void }) {
  return (
    <EmptyState
      icon={FolderOpen}
      title="No projects yet."
      description="Create a project to track milestones, share progress with clients, and keep everything in one place."
      action={{ label: 'Create project', onClick: onAction }}
    />
  )
}

export function EmptySearchResults({
  query,
  onAction,
}: {
  query: string
  onAction?: () => void
}) {
  return (
    <EmptyState
      icon={Search}
      title={`No results for "${query}"`}
      description="Try different words, or check if there's a typo. If you can't find what you need, open a support ticket."
      action={onAction ? { label: 'Open a ticket', onClick: onAction } : undefined}
    />
  )
}

export function EmptyNotifications() {
  return (
    <EmptyState
      icon={Bell}
      title="You're up to date."
      description="No new notifications."
    />
  )
}

export function EmptyAnnouncements({ isManager, onAction }: { isManager: boolean; onAction?: () => void }) {
  return (
    <EmptyState
      icon={Megaphone}
      title="No announcements."
      description="Company announcements will appear here."
      action={isManager && onAction ? { label: 'Post announcement', onClick: onAction } : undefined}
    />
  )
}

export function EmptyFilterResults({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      icon={Filter}
      title="No events match your filters."
      description="Try adjusting the date range or clearing some filters."
      action={{ label: 'Clear filters', onClick: onClear }}
    />
  )
}
