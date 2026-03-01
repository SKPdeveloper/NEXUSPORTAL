// Milestone templates for different project types

import type { MilestoneStatus } from '@/stores/projectStore'

export interface MilestoneTemplate {
  id: string
  name: string
  description: string
  category: string
  milestones: {
    title: string
    description?: string
    daysFromStart: number // Days from project start to deadline
    status: MilestoneStatus
  }[]
}

export const milestoneTemplates: MilestoneTemplate[] = [
  // Web Development
  {
    id: 'web-basic',
    name: 'Website Development (Basic)',
    description: 'Standard website development process with 4 key milestones',
    category: 'Web Development',
    milestones: [
      { title: 'Discovery & Requirements', description: 'Initial research, requirements gathering, and project scoping', daysFromStart: 14, status: 'pending' },
      { title: 'Design & Wireframes', description: 'UI/UX design, wireframes, and design system', daysFromStart: 28, status: 'pending' },
      { title: 'Development', description: 'Frontend and backend development', daysFromStart: 56, status: 'pending' },
      { title: 'Testing & Launch', description: 'QA testing, bug fixes, and production deployment', daysFromStart: 70, status: 'pending' },
    ],
  },
  {
    id: 'web-advanced',
    name: 'Website Development (Full)',
    description: 'Comprehensive website development with detailed phases',
    category: 'Web Development',
    milestones: [
      { title: 'Discovery & Research', description: 'Stakeholder interviews, competitor analysis, requirements gathering', daysFromStart: 7, status: 'pending' },
      { title: 'Information Architecture', description: 'Site map, user flows, content structure', daysFromStart: 14, status: 'pending' },
      { title: 'Wireframes & Prototypes', description: 'Low-fidelity wireframes, interactive prototypes', daysFromStart: 21, status: 'pending' },
      { title: 'Visual Design', description: 'UI design, design system, responsive layouts', daysFromStart: 35, status: 'pending' },
      { title: 'Frontend Development', description: 'HTML/CSS/JS implementation, responsive development', daysFromStart: 56, status: 'pending' },
      { title: 'Backend Development', description: 'Server-side logic, database, API integration', daysFromStart: 70, status: 'pending' },
      { title: 'QA & Testing', description: 'Cross-browser testing, performance optimization, bug fixes', daysFromStart: 77, status: 'pending' },
      { title: 'Launch & Training', description: 'Production deployment, documentation, training', daysFromStart: 84, status: 'pending' },
    ],
  },

  // E-commerce
  {
    id: 'ecommerce-standard',
    name: 'E-Commerce Platform',
    description: 'Online store development with payment integration',
    category: 'E-Commerce',
    milestones: [
      { title: 'Requirements & Planning', description: 'Business analysis, product catalog structure, payment requirements', daysFromStart: 10, status: 'pending' },
      { title: 'UX/UI Design', description: 'Store design, product pages, checkout flow', daysFromStart: 25, status: 'pending' },
      { title: 'Store Development', description: 'Product catalog, cart, user accounts', daysFromStart: 50, status: 'pending' },
      { title: 'Payment Integration', description: 'Payment gateway setup, order processing', daysFromStart: 60, status: 'pending' },
      { title: 'Testing & QA', description: 'Order flow testing, security audit, performance', daysFromStart: 70, status: 'pending' },
      { title: 'Launch & Training', description: 'Go-live, admin training, documentation', daysFromStart: 80, status: 'pending' },
    ],
  },

  // Mobile Development
  {
    id: 'mobile-mvp',
    name: 'Mobile App MVP',
    description: 'Minimum viable product for mobile app',
    category: 'Mobile Development',
    milestones: [
      { title: 'Discovery', description: 'User research, feature prioritization, tech stack decision', daysFromStart: 7, status: 'pending' },
      { title: 'Prototype', description: 'Interactive prototype, user testing', daysFromStart: 14, status: 'pending' },
      { title: 'UI Design', description: 'App design, design system', daysFromStart: 21, status: 'pending' },
      { title: 'Core Features', description: 'Development of core MVP features', daysFromStart: 45, status: 'pending' },
      { title: 'Testing', description: 'QA, beta testing, crash reporting', daysFromStart: 55, status: 'pending' },
      { title: 'Store Submission', description: 'App store optimization, submission', daysFromStart: 60, status: 'pending' },
    ],
  },
  {
    id: 'mobile-full',
    name: 'Mobile App (Full)',
    description: 'Complete mobile application development',
    category: 'Mobile Development',
    milestones: [
      { title: 'Discovery & Research', description: 'Market research, user personas, feature list', daysFromStart: 10, status: 'pending' },
      { title: 'UX Design', description: 'User flows, wireframes, prototype', daysFromStart: 20, status: 'pending' },
      { title: 'UI Design', description: 'Visual design, animations, design system', daysFromStart: 30, status: 'pending' },
      { title: 'Backend Development', description: 'API development, database, authentication', daysFromStart: 50, status: 'pending' },
      { title: 'iOS Development', description: 'iOS app development', daysFromStart: 70, status: 'pending' },
      { title: 'Android Development', description: 'Android app development', daysFromStart: 90, status: 'pending' },
      { title: 'Integration & QA', description: 'API integration, cross-platform testing', daysFromStart: 100, status: 'pending' },
      { title: 'Beta Release', description: 'Beta testing, feedback collection', daysFromStart: 110, status: 'pending' },
      { title: 'Production Release', description: 'Final release to app stores', daysFromStart: 120, status: 'pending' },
    ],
  },

  // Branding
  {
    id: 'branding-identity',
    name: 'Brand Identity',
    description: 'Complete brand identity development',
    category: 'Branding',
    milestones: [
      { title: 'Brand Discovery', description: 'Brand audit, competitor analysis, positioning', daysFromStart: 7, status: 'pending' },
      { title: 'Strategy & Concept', description: 'Brand strategy, mood boards, concept directions', daysFromStart: 14, status: 'pending' },
      { title: 'Logo Design', description: 'Logo concepts, refinement, finalization', daysFromStart: 21, status: 'pending' },
      { title: 'Visual Identity', description: 'Color palette, typography, visual elements', daysFromStart: 28, status: 'pending' },
      { title: 'Brand Guidelines', description: 'Brand book, usage guidelines, assets', daysFromStart: 35, status: 'pending' },
    ],
  },

  // Marketing
  {
    id: 'marketing-campaign',
    name: 'Marketing Campaign',
    description: 'Digital marketing campaign execution',
    category: 'Marketing',
    milestones: [
      { title: 'Strategy & Planning', description: 'Campaign goals, target audience, budget allocation', daysFromStart: 5, status: 'pending' },
      { title: 'Content Creation', description: 'Copy, visuals, video content', daysFromStart: 15, status: 'pending' },
      { title: 'Campaign Setup', description: 'Ad platforms setup, targeting, tracking', daysFromStart: 20, status: 'pending' },
      { title: 'Launch', description: 'Campaign launch, initial monitoring', daysFromStart: 22, status: 'pending' },
      { title: 'Optimization', description: 'Performance analysis, A/B testing, optimization', daysFromStart: 40, status: 'pending' },
      { title: 'Reporting', description: 'Final report, insights, recommendations', daysFromStart: 50, status: 'pending' },
    ],
  },

  // SEO
  {
    id: 'seo-audit',
    name: 'SEO Audit & Optimization',
    description: 'Comprehensive SEO audit and implementation',
    category: 'SEO',
    milestones: [
      { title: 'Technical Audit', description: 'Site crawl, technical issues identification', daysFromStart: 7, status: 'pending' },
      { title: 'Content Audit', description: 'Content analysis, keyword research', daysFromStart: 14, status: 'pending' },
      { title: 'Competitor Analysis', description: 'Competitor SEO strategy analysis', daysFromStart: 18, status: 'pending' },
      { title: 'Strategy & Roadmap', description: 'SEO strategy, prioritized action plan', daysFromStart: 21, status: 'pending' },
      { title: 'Technical Fixes', description: 'Implementation of technical improvements', daysFromStart: 35, status: 'pending' },
      { title: 'Content Optimization', description: 'On-page optimization, content updates', daysFromStart: 50, status: 'pending' },
      { title: 'Monitoring & Reporting', description: 'Performance tracking, monthly reports', daysFromStart: 60, status: 'pending' },
    ],
  },

  // Consulting
  {
    id: 'consulting-audit',
    name: 'Business Audit',
    description: 'Business process audit and recommendations',
    category: 'Consulting',
    milestones: [
      { title: 'Kickoff & Data Collection', description: 'Stakeholder interviews, document review', daysFromStart: 5, status: 'pending' },
      { title: 'Analysis', description: 'Process analysis, pain points identification', daysFromStart: 15, status: 'pending' },
      { title: 'Recommendations', description: 'Recommendations report, prioritization', daysFromStart: 20, status: 'pending' },
      { title: 'Presentation', description: 'Findings presentation, Q&A session', daysFromStart: 22, status: 'pending' },
    ],
  },

  // Support
  {
    id: 'support-monthly',
    name: 'Monthly Support',
    description: 'Ongoing monthly support and maintenance',
    category: 'Support',
    milestones: [
      { title: 'Month 1', description: 'Initial support period', daysFromStart: 30, status: 'pending' },
      { title: 'Month 2', description: 'Ongoing support', daysFromStart: 60, status: 'pending' },
      { title: 'Month 3', description: 'Ongoing support', daysFromStart: 90, status: 'pending' },
      { title: 'Review & Renewal', description: 'Performance review, contract renewal', daysFromStart: 100, status: 'pending' },
    ],
  },

  // Integration
  {
    id: 'integration-api',
    name: 'API Integration',
    description: 'Third-party API integration project',
    category: 'Integration',
    milestones: [
      { title: 'Requirements Analysis', description: 'API documentation review, requirements', daysFromStart: 5, status: 'pending' },
      { title: 'Architecture Design', description: 'Integration architecture, data mapping', daysFromStart: 10, status: 'pending' },
      { title: 'Development', description: 'Integration development, error handling', daysFromStart: 25, status: 'pending' },
      { title: 'Testing', description: 'Integration testing, edge cases', daysFromStart: 32, status: 'pending' },
      { title: 'Deployment', description: 'Production deployment, monitoring setup', daysFromStart: 35, status: 'pending' },
    ],
  },

  // Data Migration
  {
    id: 'data-migration',
    name: 'Data Migration',
    description: 'Data migration between systems',
    category: 'Data',
    milestones: [
      { title: 'Assessment', description: 'Current data audit, mapping requirements', daysFromStart: 7, status: 'pending' },
      { title: 'Migration Plan', description: 'Migration strategy, rollback plan', daysFromStart: 12, status: 'pending' },
      { title: 'Development', description: 'Migration scripts, transformation logic', daysFromStart: 25, status: 'pending' },
      { title: 'Test Migration', description: 'Dry run, data validation', daysFromStart: 30, status: 'pending' },
      { title: 'Production Migration', description: 'Final migration, verification', daysFromStart: 35, status: 'pending' },
    ],
  },

  // UI/UX Redesign
  {
    id: 'ux-redesign',
    name: 'UX Redesign',
    description: 'User experience redesign project',
    category: 'Design',
    milestones: [
      { title: 'UX Audit', description: 'Current UX analysis, user feedback', daysFromStart: 7, status: 'pending' },
      { title: 'User Research', description: 'User interviews, surveys, analytics', daysFromStart: 14, status: 'pending' },
      { title: 'Information Architecture', description: 'New site structure, navigation', daysFromStart: 21, status: 'pending' },
      { title: 'Wireframes', description: 'Low-fidelity wireframes', daysFromStart: 28, status: 'pending' },
      { title: 'Prototype & Testing', description: 'Interactive prototype, user testing', daysFromStart: 35, status: 'pending' },
      { title: 'Visual Design', description: 'Final UI design, handoff', daysFromStart: 45, status: 'pending' },
    ],
  },

  // Automation
  {
    id: 'automation',
    name: 'Process Automation',
    description: 'Business process automation',
    category: 'Automation',
    milestones: [
      { title: 'Process Mapping', description: 'Current process documentation', daysFromStart: 7, status: 'pending' },
      { title: 'Automation Design', description: 'Automation workflow design', daysFromStart: 14, status: 'pending' },
      { title: 'Development', description: 'Automation implementation', daysFromStart: 30, status: 'pending' },
      { title: 'Testing', description: 'End-to-end testing', daysFromStart: 37, status: 'pending' },
      { title: 'Training & Rollout', description: 'User training, gradual rollout', daysFromStart: 42, status: 'pending' },
    ],
  },

  // Custom (empty)
  {
    id: 'custom',
    name: 'Custom Project',
    description: 'Start with no milestones - add your own',
    category: 'Custom',
    milestones: [],
  },
]

// Get unique categories
export const getTemplateCategories = (): string[] => {
  return [...new Set(milestoneTemplates.map(t => t.category))]
}

// Get templates by category
export const getTemplatesByCategory = (category: string): MilestoneTemplate[] => {
  return milestoneTemplates.filter(t => t.category === category)
}

// Generate milestones from template with real dates
export const generateMilestonesFromTemplate = (
  template: MilestoneTemplate,
  startDate: Date = new Date()
): { title: string; description?: string; dueDate: string; status: MilestoneStatus; order: number }[] => {
  return template.milestones.map((m, index) => {
    const dueDate = new Date(startDate)
    dueDate.setDate(dueDate.getDate() + m.daysFromStart)
    return {
      title: m.title,
      description: m.description,
      dueDate: dueDate.toISOString().split('T')[0],
      status: m.status,
      order: index + 1,
    }
  })
}
