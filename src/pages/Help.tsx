import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import {
  BookOpen,
  Code2,
  Layers,
  Palette,
  Shield,
  Zap,
  Database,
  Globe,
  Smartphone,
  Server,
  ChevronRight,
  ExternalLink,
  Sparkles,
  LayoutDashboard,
  Ticket,
  FolderOpen,
  FolderKanban,
  Users,
  BarChart3,
  Settings,
  Bell,
  Search,
  MessageSquare,
  HelpCircle,
  FileText,
  Lock,
  Megaphone,
} from 'lucide-react'

interface DocSection {
  id: string
  title: string
  icon: React.ElementType
  color: string
}

const sections: DocSection[] = [
  { id: 'overview', title: 'System Overview', icon: BookOpen, color: 'from-brand-500 to-brand-600' },
  { id: 'features', title: 'Features', icon: Layers, color: 'from-blue-500 to-indigo-600' },
  { id: 'tech', title: 'Technologies', icon: Code2, color: 'from-emerald-500 to-teal-600' },
  { id: 'design', title: 'Design System', icon: Palette, color: 'from-pink-500 to-rose-600' },
  { id: 'security', title: 'Security', icon: Shield, color: 'from-amber-500 to-orange-600' },
  { id: 'api', title: 'API & Backend', icon: Server, color: 'from-purple-500 to-fuchsia-600' },
]

const features = [
  {
    icon: LayoutDashboard,
    title: 'Dashboard',
    description: 'Main dashboard with activity overview, tickets, documents, and projects. Adaptive design for different roles.',
  },
  {
    icon: Ticket,
    title: 'Ticket System',
    description: 'Full-featured support system with priorities, statuses, SLA timers, and rich-text comments.',
  },
  {
    icon: FolderOpen,
    title: 'Documents',
    description: 'Secure document storage and sharing with versioning, watermarks, and expiration dates.',
  },
  {
    icon: FolderKanban,
    title: 'Projects',
    description: 'Project progress tracking with milestones, deadlines, and visual completion indicators.',
  },
  {
    icon: Users,
    title: 'Client Management',
    description: 'Full client lifecycle: invitations, onboarding, profiles, and interaction history.',
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description: 'Data visualization with charts, metrics, and reports for decision-making.',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Real-time notification system with push notifications and email alerts.',
  },
  {
    icon: Search,
    title: 'Command Palette',
    description: 'Quick search and navigation using keyboard shortcuts (Cmd+K / Ctrl+K).',
  },
  {
    icon: Palette,
    title: 'Themes',
    description: 'Light and dark theme support with automatic switching based on system settings.',
  },
  {
    icon: Globe,
    title: 'Internationalization',
    description: 'Multi-language support with i18next. Ready infrastructure for localization.',
  },
  {
    icon: Lock,
    title: 'Authentication',
    description: 'Secure login with MFA support, sessions, and password recovery.',
  },
  {
    icon: Megaphone,
    title: 'Announcements',
    description: 'News and updates publishing with visibility levels and pinning.',
  },
]

const technologies = [
  {
    category: 'Frontend',
    items: [
      { name: 'React 19', description: 'Latest version with new hooks and optimizations' },
      { name: 'TypeScript 5.9', description: 'Strict typing for reliable code' },
      { name: 'Vite 7.3', description: 'Lightning-fast dev server and build' },
      { name: 'React Router 7', description: 'Routing with lazy loading' },
    ],
  },
  {
    category: 'Styling',
    items: [
      { name: 'Tailwind CSS 4', description: 'Utility-first CSS with custom themes' },
      { name: 'CSS Variables', description: 'Dynamic variables for theming' },
      { name: 'Framer Motion', description: 'Smooth animations and transitions' },
    ],
  },
  {
    category: 'State & Data',
    items: [
      { name: 'Zustand', description: 'Lightweight and flexible state management' },
      { name: 'TanStack Query', description: 'Data caching and synchronization' },
      { name: 'React Hook Form', description: 'Form validation with Zod' },
    ],
  },
  {
    category: 'UI Components',
    items: [
      { name: 'Radix UI', description: 'Accessible headless components' },
      { name: 'Lucide Icons', description: '1000+ vector icons' },
      { name: 'Tiptap', description: 'Rich-text editor' },
      { name: 'cmdk', description: 'Command palette' },
    ],
  },
  {
    category: 'Backend Ready',
    items: [
      { name: 'REST API', description: 'Ready structure for integration' },
      { name: 'WebSocket', description: 'Real-time updates' },
      { name: 'JWT Auth', description: 'Token-based authorization' },
      { name: 'File Upload', description: 'File uploading' },
    ],
  },
]

const designTokens = [
  { name: 'Brand Colors', value: '#ff5d3a → #ea4c2a', class: 'bg-gradient-to-r from-brand-500 to-brand-600' },
  { name: 'Success', value: '#22c55e', class: 'bg-success-500' },
  { name: 'Warning', value: '#f59e0b', class: 'bg-warning-500' },
  { name: 'Danger', value: '#ef4444', class: 'bg-danger-500' },
  { name: 'Info', value: '#06b6d4', class: 'bg-info-500' },
]

export function HelpPage() {
  const [activeSection, setActiveSection] = useState('overview')

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-700 rounded-2xl p-8 text-white">
        <div className="absolute inset-0 bg-grid-white/10" />
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-purple-400/30 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-purple-200" />
            <span className="text-purple-200 text-sm font-medium">Documentation</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">NexusPortal Help</h1>
          <p className="text-purple-100 max-w-2xl">
            Complete documentation of features, technologies, and architecture of Veltora Client Portal
          </p>
        </div>

        {/* Quick Stats */}
        <div className="relative grid grid-cols-4 gap-4 mt-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <p className="text-3xl font-bold">12+</p>
            <p className="text-purple-200 text-sm">Features</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <p className="text-3xl font-bold">15+</p>
            <p className="text-purple-200 text-sm">Technologies</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <p className="text-3xl font-bold">4</p>
            <p className="text-purple-200 text-sm">User Roles</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <p className="text-3xl font-bold">2</p>
            <p className="text-purple-200 text-sm">Themes</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-2 sticky top-20">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all',
                  activeSection === section.id
                    ? 'bg-white border-2 border-neutral-200 shadow-lg'
                    : 'hover:bg-neutral-50'
                )}
              >
                <div className={cn(
                  'h-9 w-9 rounded-lg flex items-center justify-center bg-gradient-to-br',
                  section.color
                )}>
                  <section.icon className="h-4 w-4 text-white" />
                </div>
                <span className={cn(
                  'font-medium',
                  activeSection === section.id ? 'text-neutral-900' : 'text-neutral-600'
                )}>{section.title}</span>
                <ChevronRight className={cn(
                  'h-4 w-4 ml-auto text-neutral-300 transition-transform',
                  activeSection === section.id && 'text-neutral-500 rotate-90'
                )} />
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Overview */}
          {activeSection === 'overview' && (
            <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-600">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-neutral-900">System Overview</h2>
                  <p className="text-neutral-500">NexusPortal — Veltora Client Portal</p>
                </div>
              </div>

              <div className="prose prose-neutral max-w-none">
                <p className="text-neutral-600 leading-relaxed">
                  <strong>NexusPortal</strong> is a modern client portal for Veltora,
                  built with React and TypeScript. The system provides a complete client interaction cycle:
                  from registration and onboarding to support via tickets, document sharing, and project tracking.
                </p>

                <h3 className="text-lg font-semibold text-neutral-900 mt-6 mb-3">User Roles</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-8 w-8 bg-success-100 rounded-lg flex items-center justify-center">
                        <Users className="h-4 w-4 text-success-600" />
                      </div>
                      <span className="font-semibold text-neutral-900">Client</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Access to own tickets, documents, and projects. View announcements and knowledge base.
                    </p>
                  </div>
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-8 w-8 bg-info-100 rounded-lg flex items-center justify-center">
                        <Users className="h-4 w-4 text-info-600" />
                      </div>
                      <span className="font-semibold text-neutral-900">Manager</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Client management, ticket processing, document publishing, and analytics.
                    </p>
                  </div>
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-8 w-8 bg-danger-100 rounded-lg flex items-center justify-center">
                        <Shield className="h-4 w-4 text-danger-600" />
                      </div>
                      <span className="font-semibold text-neutral-900">Admin</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Full system control, user management, audit, and branding.
                    </p>
                  </div>
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-8 w-8 bg-neutral-200 rounded-lg flex items-center justify-center">
                        <Globe className="h-4 w-4 text-neutral-600" />
                      </div>
                      <span className="font-semibold text-neutral-900">Guest</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Public pages: Landing, About, Services, Contact. Ability to request access.
                    </p>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-neutral-900 mt-6 mb-3">Architecture</h3>
                <p className="text-neutral-600">
                  The project uses a modular architecture with separation into:
                </p>
                <ul className="text-neutral-600 space-y-1">
                  <li><code className="bg-neutral-100 px-1.5 py-0.5 rounded text-sm">/pages</code> — route pages</li>
                  <li><code className="bg-neutral-100 px-1.5 py-0.5 rounded text-sm">/components</code> — UI and layout components</li>
                  <li><code className="bg-neutral-100 px-1.5 py-0.5 rounded text-sm">/stores</code> — Zustand stores for state</li>
                  <li><code className="bg-neutral-100 px-1.5 py-0.5 rounded text-sm">/hooks</code> — custom React hooks</li>
                  <li><code className="bg-neutral-100 px-1.5 py-0.5 rounded text-sm">/lib</code> — utilities and configurations</li>
                  <li><code className="bg-neutral-100 px-1.5 py-0.5 rounded text-sm">/types</code> — TypeScript types</li>
                </ul>
              </div>
            </div>
          )}

          {/* Features */}
          {activeSection === 'features' && (
            <div className="space-y-6">
              <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">
                    <Layers className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-neutral-900">Features</h2>
                    <p className="text-neutral-500">Complete list of system capabilities</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {features.map((feature, index) => (
                    <div
                      key={index}
                      className="group p-4 bg-neutral-50 rounded-xl hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50 transition-all border border-transparent hover:border-blue-200"
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                          <feature.icon className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-neutral-900 mb-1">{feature.title}</h3>
                          <p className="text-sm text-neutral-600">{feature.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Technologies */}
          {activeSection === 'tech' && (
            <div className="space-y-6">
              <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600">
                    <Code2 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-neutral-900">Technologies</h2>
                    <p className="text-neutral-500">Project technology stack</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {technologies.map((category) => (
                    <div key={category.category}>
                      <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">
                        {category.category}
                      </h3>
                      <div className="grid md:grid-cols-2 gap-3">
                        {category.items.map((item) => (
                          <div
                            key={item.name}
                            className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl hover:bg-emerald-50 transition-colors"
                          >
                            <div className="h-2 w-2 rounded-full bg-emerald-500" />
                            <div>
                              <span className="font-medium text-neutral-900">{item.name}</span>
                              <span className="text-neutral-400 mx-2">—</span>
                              <span className="text-sm text-neutral-600">{item.description}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Design System */}
          {activeSection === 'design' && (
            <div className="space-y-6">
              <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-pink-500 to-rose-600">
                    <Palette className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-neutral-900">Design System</h2>
                    <p className="text-neutral-500">Colors, typography, and components</p>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-neutral-900 mb-4">Color Palette</h3>
                <div className="grid grid-cols-5 gap-4 mb-8">
                  {designTokens.map((token) => (
                    <div key={token.name} className="text-center">
                      <div className={cn('h-16 w-full rounded-xl shadow-md mb-2', token.class)} />
                      <p className="text-sm font-medium text-neutral-900">{token.name}</p>
                      <p className="text-xs text-neutral-500">{token.value}</p>
                    </div>
                  ))}
                </div>

                <h3 className="text-lg font-semibold text-neutral-900 mb-4">Components</h3>
                <div className="flex flex-wrap gap-3">
                  <Button>Primary Button</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>

                <h3 className="text-lg font-semibold text-neutral-900 mt-8 mb-4">Effects</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <div className="h-20 bg-white rounded-xl shadow-soft mb-3" />
                    <p className="text-sm font-medium text-neutral-900">Shadow Soft</p>
                  </div>
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <div className="h-20 bg-white rounded-xl shadow-lg glow-brand mb-3" />
                    <p className="text-sm font-medium text-neutral-900">Glow Brand</p>
                  </div>
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <div className="h-20 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl mb-3 animate-gradient" />
                    <p className="text-sm font-medium text-neutral-900">Animate Gradient</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security */}
          {activeSection === 'security' && (
            <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-neutral-900">Security</h2>
                  <p className="text-neutral-500">Data protection and authentication</p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { title: 'JWT Authentication', desc: 'Stateless authorization with tokens' },
                  { title: 'Two-Factor Authentication (MFA)', desc: 'Additional layer of account protection' },
                  { title: 'Session Management', desc: 'View and terminate active sessions' },
                  { title: 'Role-Based Access Control (RBAC)', desc: 'Permission control at the role level' },
                  { title: 'Form Validation', desc: 'Zod schemas for client-side validation' },
                  { title: 'XSS Protection', desc: 'Input data sanitization' },
                  { title: 'HTTPS Only', desc: 'All traffic encryption' },
                  { title: 'Password Policy', desc: 'Password complexity requirements' },
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-amber-50 rounded-xl">
                    <div className="h-6 w-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-neutral-900">{item.title}</h4>
                      <p className="text-sm text-neutral-600">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* API */}
          {activeSection === 'api' && (
            <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-fuchsia-600">
                  <Server className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-neutral-900">API & Backend</h2>
                  <p className="text-neutral-500">Integration and server-side</p>
                </div>
              </div>

              <div className="bg-neutral-900 rounded-xl p-4 mb-6 overflow-x-auto">
                <pre className="text-sm text-green-400 font-mono">
{`// API endpoints example
GET    /api/v1/tickets          // List tickets
POST   /api/v1/tickets          // Create ticket
GET    /api/v1/tickets/:id      // Ticket details
PUT    /api/v1/tickets/:id      // Update ticket
DELETE /api/v1/tickets/:id      // Delete ticket

GET    /api/v1/documents        // Documents
POST   /api/v1/documents/upload // Upload file
GET    /api/v1/projects         // Projects
GET    /api/v1/analytics        // Analytics
POST   /api/v1/auth/login       // Login
POST   /api/v1/auth/refresh     // Refresh token`}
                </pre>
              </div>

              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Integration Readiness</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-purple-50 rounded-xl">
                  <h4 className="font-semibold text-neutral-900 mb-2">React Query</h4>
                  <p className="text-sm text-neutral-600">
                    Configured queryClient for caching, refetching, and optimistic updates.
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-xl">
                  <h4 className="font-semibold text-neutral-900 mb-2">API Layer</h4>
                  <p className="text-sm text-neutral-600">
                    Ready structure in /src/api for HTTP client and endpoints.
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-xl">
                  <h4 className="font-semibold text-neutral-900 mb-2">WebSocket</h4>
                  <p className="text-sm text-neutral-600">
                    Prepared for real-time ticket and notification updates.
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-xl">
                  <h4 className="font-semibold text-neutral-900 mb-2">File Upload</h4>
                  <p className="text-sm text-neutral-600">
                    Components for uploading with drag and drop and preview.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
