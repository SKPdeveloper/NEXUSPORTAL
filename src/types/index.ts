// User & Auth Types
export type UserRole = 'guest' | 'client' | 'manager' | 'admin'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  displayName: string
  role: UserRole
  avatar?: string
  phone?: string
  jobTitle?: string
  bio?: string
  companyId?: string
  companyName?: string
  createdAt: string
  lastLoginAt?: string
  mfaEnabled: boolean
  status: 'active' | 'pending' | 'inactive'
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

// Ticket Types
export type TicketStatus = 'open' | 'in_progress' | 'awaiting_client' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent'
export type TicketCategory = 'account_billing' | 'technical' | 'data_privacy' | 'feature_question' | 'other'

export interface Ticket {
  id: string
  number: string
  subject: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  clientId: string
  clientName: string
  clientEmail: string
  companyId?: string
  companyName?: string
  assignedToId?: string
  assignedToName?: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  closedAt?: string
  slaDeadline: string
  slaPaused: boolean
  attachments: Attachment[]
  comments: TicketComment[]
}

export interface TicketComment {
  id: string
  ticketId: string
  authorId: string
  authorName: string
  authorAvatar?: string
  authorRole: UserRole
  content: string
  isInternal: boolean
  createdAt: string
  attachments: Attachment[]
}

// Document Types
export type DocumentType = 'pdf' | 'docx' | 'xlsx' | 'csv' | 'png' | 'jpg' | 'zip' | 'other'

export interface Document {
  id: string
  title: string
  description?: string
  fileName: string
  fileType: DocumentType
  fileSize: number
  category?: string
  tags: string[]
  uploadedById: string
  uploadedByName: string
  sharedWith: DocumentShare[]
  version: number
  versions: DocumentVersion[]
  watermarkEnabled: boolean
  accessExpiry?: string
  downloadCount: number
  createdAt: string
  updatedAt: string
}

export interface DocumentShare {
  type: 'user' | 'company' | 'all'
  id?: string
  name?: string
}

export interface DocumentVersion {
  version: number
  uploadedAt: string
  uploadedByName: string
  fileSize: number
}

// Project Types
export type ProjectStatus = 'draft' | 'pending_approval' | 'active' | 'on_hold' | 'completed' | 'rejected'
export type MilestoneStatus = 'pending' | 'in_progress' | 'completed' | 'overdue'

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  clientId: string
  clientName: string
  companyId?: string
  companyName?: string
  managerId: string
  managerName: string
  startDate: string
  endDate?: string
  milestones: Milestone[]
  commentsEnabled: boolean
  createdAt: string
  updatedAt: string
}

export interface Milestone {
  id: string
  projectId: string
  title: string
  description?: string
  status: MilestoneStatus
  dueDate: string
  completedAt?: string
  order: number
}

// Company Types
export interface Company {
  id: string
  name: string
  website?: string
  industry?: string
  clientCount: number
  createdAt: string
}

// Notification Types
export type NotificationType =
  | 'ticket_update'
  | 'ticket_resolved'
  | 'document_shared'
  | 'project_update'
  | 'announcement'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  linkUrl?: string
  read: boolean
  createdAt: string
}

// Announcement Types
export type AnnouncementVisibility = 'public' | 'client' | 'internal'

export interface Announcement {
  id: string
  title: string
  content: string
  visibility: AnnouncementVisibility
  pinned: boolean
  authorId: string
  authorName: string
  publishedAt?: string
  scheduledFor?: string
  expiresAt?: string
  status: 'draft' | 'pending_review' | 'published' | 'archived'
  createdAt: string
}

// Audit Log Types
export interface AuditLogEntry {
  id: string
  userId: string
  userName: string
  userEmail: string
  action: string
  entityType: string
  entityId: string
  changes?: Record<string, { before: unknown; after: unknown }>
  ipAddress: string
  userAgent: string
  result: 'success' | 'failure'
  createdAt: string
}

// Attachment Type
export interface Attachment {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  url: string
  uploadedAt: string
}

// API Response Types
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiError {
  code: string
  message: string
  details?: Record<string, string[]>
}

// Registration Request Types
export type RegistrationRequestStatus = 'pending' | 'approved' | 'rejected'

export interface RegistrationRequest {
  id: string
  firstName: string
  lastName: string
  email: string
  company: string
  password: string // In production — hash this
  status: RegistrationRequestStatus
  reviewedBy?: string
  reviewedAt?: string
  rejectionReason?: string
  createdAt: string
}

// Form Types
export interface ContactFormData {
  name: string
  email: string
  subject: 'general' | 'support' | 'project' | 'careers' | 'other'
  message: string
  newsletter: boolean
}

export interface TicketFormData {
  subject: string
  category: TicketCategory
  description: string
  priority: TicketPriority
  attachments: File[]
}
