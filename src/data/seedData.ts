/**
 * Seed Data for NexusPortal
 * Demo data for testing and development
 */

// ============================================================================
// USERS
// ============================================================================

export interface SeedUser {
  id: string
  email: string
  password: string
  firstName: string
  lastName: string
  role: 'client' | 'manager' | 'admin'
  avatar?: string
  phone?: string
  jobTitle?: string
  company?: string
  bio?: string
  createdAt: string
  lastLoginAt?: string
  isActive: boolean
  mfaEnabled: boolean
}

export const seedUsers: SeedUser[] = [
  // ──────────────────────────────────────────────────────────────────────────
  // ADMIN
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 'usr_admin_001',
    email: 'admin@veltora.io',
    password: 'admin123',
    firstName: 'Alexander',
    lastName: 'Kovalenko',
    role: 'admin',
    phone: '+1-555-123-4567',
    jobTitle: 'System Administrator',
    bio: 'Chief Administrator of the Veltora platform',
    createdAt: '2024-01-15T10:00:00Z',
    lastLoginAt: '2026-03-01T09:30:00Z',
    isActive: true,
    mfaEnabled: true,
  },

  // ──────────────────────────────────────────────────────────────────────────
  // MANAGERS
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 'usr_manager_001',
    email: 'maria@veltora.io',
    password: 'manager123',
    firstName: 'Maria',
    lastName: 'Peterson',
    role: 'manager',
    phone: '+1-555-234-5678',
    jobTitle: 'Senior Account Manager',
    bio: 'Working with enterprise clients. 5+ years in customer success.',
    createdAt: '2024-03-20T14:00:00Z',
    lastLoginAt: '2026-03-01T08:45:00Z',
    isActive: true,
    mfaEnabled: true,
  },
  {
    id: 'usr_manager_002',
    email: 'ivan@veltora.io',
    password: 'manager123',
    firstName: 'Ivan',
    lastName: 'Shevchenko',
    role: 'manager',
    phone: '+1-555-345-6789',
    jobTitle: 'Technical Account Manager',
    bio: 'Technical support for clients with custom development projects.',
    createdAt: '2024-06-10T09:00:00Z',
    lastLoginAt: '2026-02-28T17:20:00Z',
    isActive: true,
    mfaEnabled: true,
  },

  // ──────────────────────────────────────────────────────────────────────────
  // CLIENTS
  // ──────────────────────────────────────────────────────────────────────────

  // Client 1: Active user with many tickets
  {
    id: 'usr_client_001',
    email: 'elena.bondar@gmail.com',
    password: 'client123',
    firstName: 'Elena',
    lastName: 'Bondar',
    role: 'client',
    phone: '+1-555-456-7890',
    jobTitle: 'Chief Financial Officer',
    company: 'TechStart LLC',
    bio: 'Using Veltora Finance for corporate financial management.',
    createdAt: '2025-01-10T12:00:00Z',
    lastLoginAt: '2026-03-01T10:15:00Z',
    isActive: true,
    mfaEnabled: false,
  },

  // Client 2: New user with active project
  {
    id: 'usr_client_002',
    email: 'dmitry.koval@outlook.com',
    password: 'client123',
    firstName: 'Dmitry',
    lastName: 'Koval',
    role: 'client',
    phone: '+1-555-567-8901',
    jobTitle: 'CEO',
    company: 'Digital Agency Pro',
    bio: 'Ordered custom development — internal portal for the agency.',
    createdAt: '2025-11-05T15:30:00Z',
    lastLoginAt: '2026-02-27T14:00:00Z',
    isActive: true,
    mfaEnabled: false,
  },

  // Client 3: VIP client with Pro subscription
  {
    id: 'usr_client_003',
    email: 'anna.lysenko@gmail.com',
    password: 'client123',
    firstName: 'Anna',
    lastName: 'Lysenko',
    role: 'client',
    phone: '+1-555-678-9012',
    jobTitle: 'Freelancer',
    company: 'Self-employed',
    bio: 'Veltora Finance Pro — the best tool for freelancers!',
    createdAt: '2024-08-20T10:00:00Z',
    lastLoginAt: '2026-03-01T07:30:00Z',
    isActive: true,
    mfaEnabled: true,
  },
]

// ============================================================================
// COMPANIES
// ============================================================================

export interface SeedCompany {
  id: string
  name: string
  industry: string
  size: string
  website?: string
  createdAt: string
}

export const seedCompanies: SeedCompany[] = [
  {
    id: 'comp_001',
    name: 'TechStart LLC',
    industry: 'Technology',
    size: '50-100',
    website: 'https://techstart.io',
    createdAt: '2025-01-10T12:00:00Z',
  },
  {
    id: 'comp_002',
    name: 'Digital Agency Pro',
    industry: 'Marketing & Advertising',
    size: '10-50',
    website: 'https://digitalagency.pro',
    createdAt: '2025-11-05T15:30:00Z',
  },
  {
    id: 'comp_003',
    name: 'Self-employed',
    industry: 'Freelance',
    size: '1',
    createdAt: '2024-08-20T10:00:00Z',
  },
]

// ============================================================================
// TICKETS
// ============================================================================

export interface SeedTicket {
  id: string
  number: string
  subject: string
  description: string
  status: 'open' | 'in_progress' | 'awaiting_client' | 'resolved' | 'closed'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  category: string
  clientId: string
  assignedToId?: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
}

export const seedTickets: SeedTicket[] = [
  // Elena Bondar's tickets (active user)
  {
    id: 'tkt_001',
    number: 'TKT-0042',
    subject: 'Transaction from April 12 not categorized',
    description: 'A transfer of $15,000 is not recognized by the system. Need to manually add a category, but the option is unavailable.',
    status: 'in_progress',
    priority: 'high',
    category: 'Technical Issue',
    clientId: 'usr_client_001',
    assignedToId: 'usr_manager_001',
    createdAt: '2026-02-28T14:30:00Z',
    updatedAt: '2026-03-01T09:15:00Z',
  },
  {
    id: 'tkt_002',
    number: 'TKT-0038',
    subject: 'PDF export not working',
    description: 'When trying to export the February report, I get an "Export failed" error. Tried in different browsers.',
    status: 'resolved',
    priority: 'normal',
    category: 'Technical Issue',
    clientId: 'usr_client_001',
    assignedToId: 'usr_manager_001',
    createdAt: '2026-02-25T10:00:00Z',
    updatedAt: '2026-02-26T16:45:00Z',
    resolvedAt: '2026-02-26T16:45:00Z',
  },
  {
    id: 'tkt_003',
    number: 'TKT-0031',
    subject: 'Question about connecting a new bank',
    description: 'I want to connect my Chase account. Is it supported?',
    status: 'closed',
    priority: 'low',
    category: 'Feature Question',
    clientId: 'usr_client_001',
    assignedToId: 'usr_manager_002',
    createdAt: '2026-02-15T09:00:00Z',
    updatedAt: '2026-02-17T11:30:00Z',
    resolvedAt: '2026-02-16T14:00:00Z',
  },

  // Dmitry Koval's tickets (project in development)
  {
    id: 'tkt_004',
    number: 'TKT-0045',
    subject: 'Dashboard design clarification',
    description: 'The mockup is missing a team KPI block. Can we add it in the next iteration?',
    status: 'awaiting_client',
    priority: 'normal',
    category: 'Feature Question',
    clientId: 'usr_client_002',
    assignedToId: 'usr_manager_002',
    createdAt: '2026-02-27T16:00:00Z',
    updatedAt: '2026-02-28T10:30:00Z',
  },

  // Anna Lysenko's tickets (VIP)
  {
    id: 'tkt_005',
    number: 'TKT-0047',
    subject: 'Request for extended API access',
    description: 'For integration with my accounting software, I need access to the transaction export API. Is this possible on the Pro plan?',
    status: 'open',
    priority: 'normal',
    category: 'Account & Billing',
    clientId: 'usr_client_003',
    createdAt: '2026-03-01T08:00:00Z',
    updatedAt: '2026-03-01T08:00:00Z',
  },
]

// ============================================================================
// PROJECTS
// ============================================================================

export interface SeedMilestone {
  id: string
  title: string
  description?: string
  status: 'pending' | 'in_progress' | 'completed'
  dueDate: string
  completedAt?: string
}

export interface SeedProject {
  id: string
  name: string
  description: string
  status: 'draft' | 'pending_approval' | 'active' | 'on_hold' | 'completed' | 'rejected'
  clientId: string
  managerId: string
  startDate: string
  targetEndDate: string
  completedAt?: string
  progress: number
  milestones?: SeedMilestone[]
}

export const seedProjects: SeedProject[] = [
  {
    id: 'proj_001',
    name: 'Digital Agency Pro Internal Portal',
    description: 'Development of an internal portal for managing projects, team, and agency clients.',
    status: 'active',
    clientId: 'usr_client_002',
    managerId: 'usr_manager_002',
    startDate: '2025-12-01',
    targetEndDate: '2026-04-30',
    progress: 60,
    milestones: [
      { id: 'ms_001', title: 'Discovery & Requirements', status: 'completed', dueDate: '2025-12-15', completedAt: '2025-12-14' },
      { id: 'ms_002', title: 'UI/UX Design', status: 'completed', dueDate: '2026-01-15', completedAt: '2026-01-12' },
      { id: 'ms_003', title: 'Frontend Development', status: 'in_progress', dueDate: '2026-03-01' },
      { id: 'ms_004', title: 'Backend Integration', status: 'pending', dueDate: '2026-04-01' },
      { id: 'ms_005', title: 'Testing & Launch', status: 'pending', dueDate: '2026-04-30' },
    ],
  },
  {
    id: 'proj_002',
    name: 'Veltora Finance QuickBooks Integration',
    description: 'Custom integration for automatic data import from QuickBooks to Veltora Finance.',
    status: 'completed',
    clientId: 'usr_client_001',
    managerId: 'usr_manager_001',
    startDate: '2025-06-01',
    targetEndDate: '2025-09-30',
    completedAt: '2025-09-15',
    progress: 100,
    milestones: [
      { id: 'ms_006', title: 'API Analysis', status: 'completed', dueDate: '2025-06-15', completedAt: '2025-06-14' },
      { id: 'ms_007', title: 'Development', status: 'completed', dueDate: '2025-08-15', completedAt: '2025-08-10' },
      { id: 'ms_008', title: 'Testing & Deployment', status: 'completed', dueDate: '2025-09-30', completedAt: '2025-09-15' },
    ],
  },
]

// ============================================================================
// DOCUMENTS
// ============================================================================

export interface SeedDocument {
  id: string
  title: string
  description?: string
  fileName: string
  fileType: string
  fileSize: string
  category: string
  uploadedById: string
  sharedWithIds: string[]
  createdAt: string
  expiresAt?: string
  downloadCount: number
  isWatermarked: boolean
}

export const seedDocuments: SeedDocument[] = [
  {
    id: 'doc_001',
    title: 'Portal Development Contract',
    description: 'Main contract for custom development of the internal portal project.',
    fileName: 'contract-digital-agency-2025.pdf',
    fileType: 'PDF',
    fileSize: '1.2 MB',
    category: 'Contracts',
    uploadedById: 'usr_manager_002',
    sharedWithIds: ['usr_client_002'],
    createdAt: '2025-11-28T10:00:00Z',
    downloadCount: 3,
    isWatermarked: true,
  },
  {
    id: 'doc_002',
    title: 'Q1 2026 Financial Report',
    description: 'Quarterly financial report with expense analysis and forecasts.',
    fileName: 'q1-2026-financial-report.pdf',
    fileType: 'PDF',
    fileSize: '2.4 MB',
    category: 'Reports',
    uploadedById: 'usr_manager_001',
    sharedWithIds: ['usr_client_001'],
    createdAt: '2026-02-28T10:30:00Z',
    expiresAt: '2026-06-30',
    downloadCount: 1,
    isWatermarked: true,
  },
  {
    id: 'doc_003',
    title: 'API Technical Specification',
    description: 'API documentation for integration with Veltora Finance.',
    fileName: 'veltora-api-spec-v2.pdf',
    fileType: 'PDF',
    fileSize: '856 KB',
    category: 'Technical',
    uploadedById: 'usr_manager_001',
    sharedWithIds: ['usr_client_001', 'usr_client_003'],
    createdAt: '2026-01-15T14:00:00Z',
    downloadCount: 8,
    isWatermarked: false,
  },
  {
    id: 'doc_004',
    title: 'Dashboard Mockups v3',
    description: 'Final dashboard mockups after the 3rd iteration of revisions.',
    fileName: 'dashboard-mockups-v3.zip',
    fileType: 'ZIP',
    fileSize: '15.8 MB',
    category: 'Design',
    uploadedById: 'usr_manager_002',
    sharedWithIds: ['usr_client_002'],
    createdAt: '2026-02-20T16:00:00Z',
    downloadCount: 2,
    isWatermarked: false,
  },
]

// ============================================================================
// ANNOUNCEMENTS
// ============================================================================

export interface SeedAnnouncement {
  id: string
  title: string
  content: string
  visibility: 'public' | 'client' | 'internal'
  isPinned: boolean
  authorId: string
  createdAt: string
  expiresAt?: string
}

export const seedAnnouncements: SeedAnnouncement[] = [
  {
    id: 'ann_001',
    title: 'Scheduled maintenance on March 5',
    content: 'Dear clients! On March 5 from 02:00 to 04:00 EST, scheduled maintenance will be performed. The portal will be unavailable during this time.',
    visibility: 'client',
    isPinned: true,
    authorId: 'usr_admin_001',
    createdAt: '2026-02-28T12:00:00Z',
    expiresAt: '2026-03-06T00:00:00Z',
  },
  {
    id: 'ann_002',
    title: 'New feature: Excel Export',
    content: 'We are pleased to announce that you can now export reports not only to PDF but also to Excel format (.xlsx). This feature is available to all Pro and Family plan users.',
    visibility: 'client',
    isPinned: false,
    authorId: 'usr_manager_001',
    createdAt: '2026-02-20T10:00:00Z',
  },
  {
    id: 'ann_003',
    title: 'Internal team meeting — Friday 2:00 PM',
    content: 'Reminder: general support team meeting on Friday at 2:00 PM in Google Meet. We will discuss new processes for working with VIP clients.',
    visibility: 'internal',
    isPinned: false,
    authorId: 'usr_admin_001',
    createdAt: '2026-02-27T09:00:00Z',
  },
]

// ============================================================================
// QUICK LOGIN DATA (for login page)
// ============================================================================

export interface QuickLoginUser {
  email: string
  password: string
  name: string
  role: 'client' | 'manager' | 'admin'
  description: string
  avatar?: string
}

export const quickLoginUsers: QuickLoginUser[] = [
  {
    email: 'admin@veltora.io',
    password: 'admin123',
    name: 'Alexander K.',
    role: 'admin',
    description: 'Full system access, audit, settings',
  },
  {
    email: 'maria@veltora.io',
    password: 'manager123',
    name: 'Maria P.',
    role: 'manager',
    description: 'Enterprise clients, 12 active tickets',
  },
  {
    email: 'ivan@veltora.io',
    password: 'manager123',
    name: 'Ivan S.',
    role: 'manager',
    description: 'Custom development, 3 active projects',
  },
  {
    email: 'elena.bondar@gmail.com',
    password: 'client123',
    name: 'Elena B.',
    role: 'client',
    description: 'TechStart LLC • 5 tickets, 2 documents',
  },
  {
    email: 'dmitry.koval@outlook.com',
    password: 'client123',
    name: 'Dmitry K.',
    role: 'client',
    description: 'Digital Agency • Project in progress (60%)',
  },
  {
    email: 'anna.lysenko@gmail.com',
    password: 'client123',
    name: 'Anna L.',
    role: 'client',
    description: 'Pro subscription • VIP client, MFA enabled',
  },
]

// ============================================================================
// SEED FUNCTION (for API simulation)
// ============================================================================

export function getSeedData() {
  return {
    users: seedUsers,
    companies: seedCompanies,
    tickets: seedTickets,
    projects: seedProjects,
    documents: seedDocuments,
    announcements: seedAnnouncements,
  }
}

export function findUserByEmail(email: string): SeedUser | undefined {
  return seedUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function findUserById(id: string): SeedUser | undefined {
  return seedUsers.find((u) => u.id === id)
}

export function getTicketsByClientId(clientId: string): SeedTicket[] {
  return seedTickets.filter((t) => t.clientId === clientId)
}

export function getDocumentsByClientId(clientId: string): SeedDocument[] {
  return seedDocuments.filter((d) => d.sharedWithIds.includes(clientId))
}

export function getProjectsByClientId(clientId: string): SeedProject[] {
  return seedProjects.filter((p) => p.clientId === clientId)
}
