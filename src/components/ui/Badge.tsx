import { cn } from '@/lib/utils'
import type { TicketStatus, TicketPriority, ProjectStatus } from '@/types'

interface BadgeProps {
  children: React.ReactNode
  variant?:
    | 'default'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'neutral'
  size?: 'sm' | 'md'
  className?: string
}

export function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className,
}: BadgeProps) {
  const variants = {
    default: 'bg-brand-100 text-brand-700',
    success: 'bg-success-100 text-success-700',
    warning: 'bg-warning-100 text-warning-700',
    danger: 'bg-danger-100 text-danger-700',
    info: 'bg-sky-100 text-sky-700',
    neutral: 'bg-neutral-100 text-neutral-700',
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  )
}

// Specialized badges
export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const config: Record<TicketStatus, { label: string; variant: BadgeProps['variant'] }> = {
    open: { label: 'Open', variant: 'info' },
    in_progress: { label: 'In Progress', variant: 'warning' },
    awaiting_client: { label: 'Awaiting Client', variant: 'neutral' },
    resolved: { label: 'Resolved', variant: 'success' },
    closed: { label: 'Closed', variant: 'neutral' },
  }

  const { label, variant } = config[status]
  return (
    <Badge variant={variant} aria-label={`Status: ${label}`}>
      {label}
    </Badge>
  )
}

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const config: Record<TicketPriority, { label: string; variant: BadgeProps['variant'] }> = {
    low: { label: 'Low', variant: 'neutral' },
    normal: { label: 'Normal', variant: 'default' },
    high: { label: 'High', variant: 'warning' },
    urgent: { label: 'Urgent', variant: 'danger' },
  }

  const { label, variant } = config[priority]
  return (
    <Badge variant={variant} aria-label={`Priority: ${label}`}>
      {label}
    </Badge>
  )
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const config: Record<ProjectStatus, { label: string; variant: BadgeProps['variant'] }> = {
    draft: { label: 'Draft', variant: 'neutral' },
    pending_approval: { label: 'Pending Approval', variant: 'warning' },
    active: { label: 'Active', variant: 'success' },
    on_hold: { label: 'On Hold', variant: 'warning' },
    completed: { label: 'Completed', variant: 'info' },
    rejected: { label: 'Rejected', variant: 'danger' },
  }

  const { label, variant } = config[status]
  return (
    <Badge variant={variant} aria-label={`Status: ${label}`}>
      {label}
    </Badge>
  )
}
