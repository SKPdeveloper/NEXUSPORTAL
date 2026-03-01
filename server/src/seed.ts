import { prisma } from './config/prisma.js';
import { hashPassword } from './utils/password.js';

// Генерація випадкових дат
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log('🌱 Seeding database...\n');

  // ============================================================================
  // ОЧИСТКА БАЗИ ДАНИХ
  // ============================================================================
  console.log('🗑️  Clearing existing data...');

  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.ticketComment.deleteMany();
  await prisma.ticketAttachment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.documentAccess.deleteMany();
  await prisma.documentVersion.deleteMany();
  await prisma.document.deleteMany();
  await prisma.review.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.projectComment.deleteMany();
  await prisma.project.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.order.deleteMany();
  await prisma.inviteToken.deleteMany();
  await prisma.session.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.kBArticle.deleteMany();
  await prisma.kBCategory.deleteMany();
  await prisma.product.deleteMany();
  await prisma.featureFlag.deleteMany();
  await prisma.user.deleteMany();

  // ============================================================================
  // КОРИСТУВАЧІ
  // ============================================================================
  console.log('👥 Creating users...');

  const adminPassword = await hashPassword('admin123');
  const managerPassword = await hashPassword('manager123');
  const clientPassword = await hashPassword('client123');

  // ADMIN - для Quick Login
  const admin = await prisma.user.create({
    data: {
      email: 'admin@veltora.io',
      passwordHash: adminPassword,
      firstName: 'Alexander',
      lastName: 'Kovalenko',
      displayName: 'Alexander Kovalenko',
      role: 'admin',
      status: 'active',
      phone: '+1-555-100-0001',
      jobTitle: 'System Administrator',
      bio: 'Experienced system administrator with 10+ years in enterprise solutions.',
      mfaEnabled: true,
      lastLoginAt: new Date(),
    },
  });

  // MANAGERS - Maria для Quick Login
  const maria = await prisma.user.create({
    data: {
      email: 'maria@veltora.io',
      passwordHash: managerPassword,
      firstName: 'Maria',
      lastName: 'Peterson',
      displayName: 'Maria Peterson',
      role: 'manager',
      status: 'active',
      phone: '+1-555-200-0001',
      jobTitle: 'Senior Account Manager',
      bio: 'Dedicated account manager focused on client success and project delivery.',
      mfaEnabled: true,
      lastLoginAt: randomDate(new Date('2026-02-01'), new Date()),
    },
  });

  const ivan = await prisma.user.create({
    data: {
      email: 'ivan@veltora.io',
      passwordHash: managerPassword,
      firstName: 'Ivan',
      lastName: 'Shevchenko',
      displayName: 'Ivan Shevchenko',
      role: 'manager',
      status: 'active',
      phone: '+1-555-200-0002',
      jobTitle: 'Technical Account Manager',
      bio: 'Technical expert helping clients achieve their digital transformation goals.',
      mfaEnabled: true,
      lastLoginAt: randomDate(new Date('2026-02-01'), new Date()),
    },
  });

  const sarah = await prisma.user.create({
    data: {
      email: 'sarah@veltora.io',
      passwordHash: managerPassword,
      firstName: 'Sarah',
      lastName: 'Johnson',
      displayName: 'Sarah Johnson',
      role: 'manager',
      status: 'active',
      phone: '+1-555-200-0003',
      jobTitle: 'Project Manager',
      bio: 'PMP certified project manager with expertise in agile methodologies.',
      mfaEnabled: false,
      lastLoginAt: randomDate(new Date('2026-02-01'), new Date()),
    },
  });

  const managers = [maria, ivan, sarah];

  // CLIENTS - Elena для Quick Login
  const elena = await prisma.user.create({
    data: {
      email: 'elena.bondar@gmail.com',
      passwordHash: clientPassword,
      firstName: 'Elena',
      lastName: 'Bondar',
      displayName: 'Elena Bondar',
      role: 'client',
      status: 'active',
      phone: '+1-555-300-0001',
      jobTitle: 'Chief Financial Officer',
      company: 'TechStart LLC',
      bio: 'CFO at TechStart, focused on digital transformation and process optimization.',
      invitedById: maria.id,
      lastLoginAt: randomDate(new Date('2026-02-15'), new Date()),
    },
  });

  const dmitry = await prisma.user.create({
    data: {
      email: 'dmitry.koval@outlook.com',
      passwordHash: clientPassword,
      firstName: 'Dmitry',
      lastName: 'Koval',
      displayName: 'Dmitry Koval',
      role: 'client',
      status: 'active',
      phone: '+1-555-300-0002',
      jobTitle: 'CEO',
      company: 'Digital Agency Pro',
      bio: 'Entrepreneur and digital marketing expert.',
      invitedById: ivan.id,
      lastLoginAt: randomDate(new Date('2026-02-10'), new Date()),
    },
  });

  const anna = await prisma.user.create({
    data: {
      email: 'anna.white@company.com',
      passwordHash: clientPassword,
      firstName: 'Anna',
      lastName: 'White',
      displayName: 'Anna White',
      role: 'client',
      status: 'active',
      phone: '+1-555-300-0003',
      jobTitle: 'Marketing Director',
      company: 'GrowthHub Inc',
      bio: 'Marketing professional specializing in B2B SaaS.',
      invitedById: maria.id,
      lastLoginAt: randomDate(new Date('2026-02-01'), new Date()),
    },
  });

  const michael = await prisma.user.create({
    data: {
      email: 'michael.chen@startup.io',
      passwordHash: clientPassword,
      firstName: 'Michael',
      lastName: 'Chen',
      displayName: 'Michael Chen',
      role: 'client',
      status: 'active',
      phone: '+1-555-300-0004',
      jobTitle: 'CTO',
      company: 'CloudNine Solutions',
      bio: 'Tech enthusiast building the next generation of cloud infrastructure.',
      invitedById: ivan.id,
      lastLoginAt: randomDate(new Date('2026-01-15'), new Date()),
    },
  });

  const jessica = await prisma.user.create({
    data: {
      email: 'jessica.miller@enterprise.com',
      passwordHash: clientPassword,
      firstName: 'Jessica',
      lastName: 'Miller',
      displayName: 'Jessica Miller',
      role: 'client',
      status: 'active',
      phone: '+1-555-300-0005',
      jobTitle: 'VP of Operations',
      company: 'Enterprise Solutions Ltd',
      bio: 'Operations leader with focus on efficiency and automation.',
      invitedById: sarah.id,
      lastLoginAt: randomDate(new Date('2026-02-20'), new Date()),
    },
  });

  const robert = await prisma.user.create({
    data: {
      email: 'robert.taylor@fintech.co',
      passwordHash: clientPassword,
      firstName: 'Robert',
      lastName: 'Taylor',
      displayName: 'Robert Taylor',
      role: 'client',
      status: 'active',
      phone: '+1-555-300-0006',
      jobTitle: 'Product Manager',
      company: 'FinTech Innovations',
      bio: 'Building financial products that matter.',
      invitedById: maria.id,
      lastLoginAt: randomDate(new Date('2026-01-01'), new Date()),
    },
  });

  const olivia = await prisma.user.create({
    data: {
      email: 'olivia.brown@retail.com',
      passwordHash: clientPassword,
      firstName: 'Olivia',
      lastName: 'Brown',
      displayName: 'Olivia Brown',
      role: 'client',
      status: 'active',
      phone: '+1-555-300-0007',
      jobTitle: 'E-commerce Manager',
      company: 'RetailMax Group',
      bio: 'E-commerce specialist with 8+ years experience.',
      invitedById: ivan.id,
      lastLoginAt: randomDate(new Date('2026-02-25'), new Date()),
    },
  });

  // Неактивні клієнти
  const inactiveClient = await prisma.user.create({
    data: {
      email: 'inactive@example.com',
      passwordHash: clientPassword,
      firstName: 'John',
      lastName: 'Inactive',
      displayName: 'John Inactive',
      role: 'client',
      status: 'inactive',
      company: 'Old Company Inc',
      invitedById: maria.id,
    },
  });

  const pendingClient = await prisma.user.create({
    data: {
      email: 'pending@example.com',
      passwordHash: clientPassword,
      firstName: 'Jane',
      lastName: 'Pending',
      displayName: 'Jane Pending',
      role: 'client',
      status: 'pending',
      company: 'New Startup',
      invitedById: ivan.id,
    },
  });

  const clients = [elena, dmitry, anna, michael, jessica, robert, olivia];

  console.log(`   ✓ Created ${3 + managers.length + clients.length + 2} users`);

  // ============================================================================
  // ПРОДУКТИ ТА ПОСЛУГИ
  // ============================================================================
  console.log('📦 Creating products and services...');

  const products = await prisma.product.createMany({
    data: [
      // Пакети
      {
        name: 'Starter Package',
        description: 'Perfect for individuals and small projects. Includes basic support, 5 projects limit, and 10GB storage.',
        type: 'package',
        price: 999,
        features: ['Basic support', '5 projects', '10GB storage', 'Email support', 'Standard SLA'],
        popular: false,
        order: 1,
      },
      {
        name: 'Business Package',
        description: 'For growing teams and businesses. Priority support, unlimited projects, and advanced features.',
        type: 'package',
        price: 2999,
        features: ['Priority support', 'Unlimited projects', '100GB storage', 'Phone support', 'Custom integrations', 'Advanced analytics', 'Team collaboration'],
        popular: true,
        order: 2,
      },
      {
        name: 'Enterprise Package',
        description: 'For large organizations with custom needs. Includes dedicated support and enterprise features.',
        type: 'package',
        price: 9999,
        features: ['24/7 support', 'Unlimited everything', 'Dedicated account manager', 'Custom SLA', 'On-premise option', 'SSO/SAML', 'Audit logs', 'Custom contracts'],
        popular: false,
        order: 3,
      },
      // Послуги
      {
        name: 'Website Development',
        description: 'Custom website development with modern technologies. Responsive design, CMS integration, and SEO optimization.',
        type: 'service',
        price: 5000,
        features: ['Responsive design', 'CMS integration', 'SEO optimization', '3 revision rounds', 'Performance optimization'],
        order: 4,
      },
      {
        name: 'Mobile App Development',
        description: 'Native or cross-platform mobile application development for iOS and Android.',
        type: 'service',
        price: 15000,
        features: ['iOS & Android', 'UI/UX design', 'Backend API', 'Push notifications', 'App store submission'],
        order: 5,
      },
      {
        name: 'E-commerce Platform',
        description: 'Complete e-commerce solution with payment integration, inventory management, and analytics.',
        type: 'service',
        price: 12000,
        features: ['Product catalog', 'Payment gateway', 'Inventory management', 'Order tracking', 'Analytics dashboard'],
        order: 6,
      },
      {
        name: 'SEO Optimization',
        description: 'Comprehensive SEO service to improve your search engine rankings.',
        type: 'service',
        price: 1500,
        features: ['Keyword research', 'On-page optimization', 'Technical SEO audit', 'Monthly reports', 'Competitor analysis'],
        order: 7,
      },
      {
        name: 'UI/UX Design',
        description: 'Professional interface design with user research and prototyping.',
        type: 'service',
        price: 3500,
        features: ['User research', 'Wireframes', 'High-fidelity mockups', 'Interactive prototypes', 'Design system'],
        order: 8,
      },
      {
        name: 'Cloud Migration',
        description: 'Migrate your infrastructure to AWS, Azure, or GCP with zero downtime.',
        type: 'service',
        price: 8000,
        features: ['Assessment', 'Migration plan', 'Data transfer', 'Testing', 'Documentation'],
        order: 9,
      },
      {
        name: 'Technical Consulting',
        description: 'Expert advice on architecture, technology stack, and best practices.',
        type: 'service',
        price: 200,
        features: ['Architecture review', 'Tech stack advice', 'Code review', 'Performance audit', 'Security assessment'],
        order: 10,
      },
      {
        name: 'Maintenance & Support',
        description: 'Ongoing maintenance, updates, and technical support for your applications.',
        type: 'service',
        price: 1500,
        features: ['Bug fixes', 'Security updates', '24/7 monitoring', 'Monthly reports', 'Priority response'],
        order: 11,
      },
    ],
  });

  console.log(`   ✓ Created 11 products`);

  // ============================================================================
  // WALLET ТРАНЗАКЦІЇ
  // ============================================================================
  console.log('💰 Creating wallet transactions...');

  // Elena - активний клієнт з великим балансом
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: elena.id,
        type: 'deposit',
        amount: 50000,
        description: 'Initial deposit - Enterprise contract',
        createdAt: new Date('2026-01-05'),
      },
      {
        userId: elena.id,
        type: 'deposit',
        amount: 15000,
        description: 'Additional funds for Q1 projects',
        createdAt: new Date('2026-01-20'),
      },
      {
        userId: elena.id,
        type: 'purchase',
        amount: -28500,
        description: 'E-Commerce Platform Redesign project',
        createdAt: new Date('2026-01-25'),
      },
      {
        userId: elena.id,
        type: 'purchase',
        amount: -5000,
        description: 'SEO Optimization service',
        createdAt: new Date('2026-02-01'),
      },
      {
        userId: elena.id,
        type: 'deposit',
        amount: 10000,
        description: 'Monthly retainer deposit',
        createdAt: new Date('2026-02-15'),
      },
      {
        userId: elena.id,
        type: 'purchase',
        amount: -3500,
        description: 'UI/UX Design consultation',
        createdAt: new Date('2026-02-20'),
      },
    ],
  });

  // Dmitry
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: dmitry.id,
        type: 'deposit',
        amount: 30000,
        description: 'Business Package annual payment',
        createdAt: new Date('2026-02-01'),
      },
      {
        userId: dmitry.id,
        type: 'purchase',
        amount: -15000,
        description: 'Mobile App MVP development',
        createdAt: new Date('2026-02-05'),
      },
      {
        userId: dmitry.id,
        type: 'refund',
        amount: 2000,
        description: 'Partial refund - scope reduction',
        createdAt: new Date('2026-02-15'),
      },
    ],
  });

  // Anna
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: anna.id,
        type: 'deposit',
        amount: 25000,
        description: 'Marketing automation project deposit',
        createdAt: new Date('2026-01-10'),
      },
      {
        userId: anna.id,
        type: 'purchase',
        amount: -12000,
        description: 'Marketing automation platform',
        createdAt: new Date('2026-01-15'),
      },
      {
        userId: anna.id,
        type: 'purchase',
        amount: -1500,
        description: 'Monthly SEO retainer',
        createdAt: new Date('2026-02-01'),
      },
    ],
  });

  // Michael
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: michael.id,
        type: 'deposit',
        amount: 75000,
        description: 'Enterprise contract deposit',
        createdAt: new Date('2026-01-01'),
      },
      {
        userId: michael.id,
        type: 'purchase',
        amount: -35000,
        description: 'Cloud infrastructure setup',
        createdAt: new Date('2026-01-10'),
      },
      {
        userId: michael.id,
        type: 'purchase',
        amount: -8000,
        description: 'Cloud migration service',
        createdAt: new Date('2026-01-20'),
      },
      {
        userId: michael.id,
        type: 'deposit',
        amount: 20000,
        description: 'Additional development budget',
        createdAt: new Date('2026-02-10'),
      },
    ],
  });

  // Jessica
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: jessica.id,
        type: 'deposit',
        amount: 45000,
        description: 'Enterprise automation project',
        createdAt: new Date('2026-02-01'),
      },
      {
        userId: jessica.id,
        type: 'purchase',
        amount: -20000,
        description: 'Process automation platform',
        createdAt: new Date('2026-02-05'),
      },
    ],
  });

  // Robert
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: robert.id,
        type: 'deposit',
        amount: 15000,
        description: 'Product development budget',
        createdAt: new Date('2026-01-15'),
      },
      {
        userId: robert.id,
        type: 'purchase',
        amount: -5000,
        description: 'Website redesign',
        createdAt: new Date('2026-01-20'),
      },
      {
        userId: robert.id,
        type: 'purchase',
        amount: -3500,
        description: 'UI/UX design',
        createdAt: new Date('2026-02-01'),
      },
    ],
  });

  // Olivia
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: olivia.id,
        type: 'deposit',
        amount: 35000,
        description: 'E-commerce expansion project',
        createdAt: new Date('2026-02-10'),
      },
      {
        userId: olivia.id,
        type: 'purchase',
        amount: -12000,
        description: 'E-commerce platform upgrade',
        createdAt: new Date('2026-02-15'),
      },
    ],
  });

  console.log(`   ✓ Created wallet transactions for ${clients.length} clients`);

  // ============================================================================
  // ПРОЕКТИ
  // ============================================================================
  console.log('📁 Creating projects...');

  const project1 = await prisma.project.create({
    data: {
      name: 'E-Commerce Platform Redesign',
      description: 'Complete redesign of the e-commerce platform with new checkout flow, improved UX, and mobile optimization. The project includes migration to a new tech stack and integration with multiple payment providers.',
      status: 'active',
      budget: 28500,
      clientId: elena.id,
      managerId: maria.id,
      startDate: new Date('2026-01-15'),
      endDate: new Date('2026-04-15'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: project1.id, title: 'Discovery & Requirements', description: 'Gather requirements, user research, competitive analysis', status: 'completed', order: 1, completedAt: new Date('2026-01-25'), dueDate: new Date('2026-01-25') },
      { projectId: project1.id, title: 'Design & Wireframes', description: 'Create wireframes, mockups, and design system', status: 'completed', order: 2, completedAt: new Date('2026-02-10'), dueDate: new Date('2026-02-10') },
      { projectId: project1.id, title: 'Frontend Development', description: 'Build responsive UI components', status: 'in_progress', order: 3, dueDate: new Date('2026-03-01') },
      { projectId: project1.id, title: 'Backend Development', description: 'API development and database optimization', status: 'in_progress', order: 4, dueDate: new Date('2026-03-15') },
      { projectId: project1.id, title: 'Integration & Testing', description: 'Payment integration, QA testing', status: 'pending', order: 5, dueDate: new Date('2026-04-01') },
      { projectId: project1.id, title: 'Launch & Training', description: 'Deployment and client training', status: 'pending', order: 6, dueDate: new Date('2026-04-15') },
    ],
  });

  await prisma.projectComment.createMany({
    data: [
      { projectId: project1.id, authorId: maria.id, content: 'Project kickoff completed. Requirements document has been approved.', clientVisible: true, createdAt: new Date('2026-01-16') },
      { projectId: project1.id, authorId: elena.id, content: 'Looking forward to seeing the design mockups!', clientVisible: true, createdAt: new Date('2026-01-18') },
      { projectId: project1.id, authorId: maria.id, content: 'Design phase completed ahead of schedule. Moving to development.', clientVisible: true, createdAt: new Date('2026-02-08') },
      { projectId: project1.id, authorId: maria.id, content: 'Internal note: Need to coordinate with backend team on API specs.', clientVisible: false, createdAt: new Date('2026-02-12') },
      { projectId: project1.id, authorId: elena.id, content: 'The new checkout flow design looks amazing! Approved.', clientVisible: true, createdAt: new Date('2026-02-15') },
    ],
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Mobile App MVP',
      description: 'Development of a minimum viable product for iOS and Android platforms. Focus on core features: user authentication, product browsing, and basic ordering.',
      status: 'active',
      budget: 15000,
      clientId: dmitry.id,
      managerId: ivan.id,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2026-05-01'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: project2.id, title: 'Discovery & Planning', status: 'completed', order: 1, completedAt: new Date('2026-02-10'), dueDate: new Date('2026-02-10') },
      { projectId: project2.id, title: 'UI/UX Design', status: 'completed', order: 2, completedAt: new Date('2026-02-20'), dueDate: new Date('2026-02-20') },
      { projectId: project2.id, title: 'Prototype Development', status: 'in_progress', order: 3, dueDate: new Date('2026-03-10') },
      { projectId: project2.id, title: 'Core Features', status: 'pending', order: 4, dueDate: new Date('2026-04-01') },
      { projectId: project2.id, title: 'Beta Testing', status: 'pending', order: 5, dueDate: new Date('2026-04-20') },
      { projectId: project2.id, title: 'App Store Submission', status: 'pending', order: 6, dueDate: new Date('2026-05-01') },
    ],
  });

  await prisma.projectComment.createMany({
    data: [
      { projectId: project2.id, authorId: ivan.id, content: 'Kickoff meeting completed. Tech stack confirmed: React Native.', clientVisible: true, createdAt: new Date('2026-02-02') },
      { projectId: project2.id, authorId: dmitry.id, content: 'Please prioritize Android over iOS for the first release.', clientVisible: true, createdAt: new Date('2026-02-05') },
      { projectId: project2.id, authorId: ivan.id, content: 'Understood. We will focus on Android first with shared codebase.', clientVisible: true, createdAt: new Date('2026-02-06') },
    ],
  });

  const project3 = await prisma.project.create({
    data: {
      name: 'Marketing Automation Platform',
      description: 'Custom marketing automation solution with email campaigns, lead scoring, and analytics dashboard.',
      status: 'active',
      budget: 12000,
      clientId: anna.id,
      managerId: maria.id,
      startDate: new Date('2026-01-15'),
      endDate: new Date('2026-03-30'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: project3.id, title: 'Requirements Analysis', status: 'completed', order: 1, completedAt: new Date('2026-01-25'), dueDate: new Date('2026-01-25') },
      { projectId: project3.id, title: 'System Design', status: 'completed', order: 2, completedAt: new Date('2026-02-05'), dueDate: new Date('2026-02-05') },
      { projectId: project3.id, title: 'Core Platform Development', status: 'completed', order: 3, completedAt: new Date('2026-02-25'), dueDate: new Date('2026-02-20') },
      { projectId: project3.id, title: 'Email Integration', status: 'in_progress', order: 4, dueDate: new Date('2026-03-10') },
      { projectId: project3.id, title: 'Analytics Dashboard', status: 'pending', order: 5, dueDate: new Date('2026-03-20') },
      { projectId: project3.id, title: 'UAT & Launch', status: 'pending', order: 6, dueDate: new Date('2026-03-30') },
    ],
  });

  const project4 = await prisma.project.create({
    data: {
      name: 'Cloud Infrastructure Migration',
      description: 'Migration from on-premise servers to AWS cloud infrastructure with zero downtime requirement.',
      status: 'active',
      budget: 35000,
      clientId: michael.id,
      managerId: ivan.id,
      startDate: new Date('2026-01-10'),
      endDate: new Date('2026-04-30'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: project4.id, title: 'Infrastructure Assessment', status: 'completed', order: 1, completedAt: new Date('2026-01-20'), dueDate: new Date('2026-01-20') },
      { projectId: project4.id, title: 'Migration Planning', status: 'completed', order: 2, completedAt: new Date('2026-02-01'), dueDate: new Date('2026-02-01') },
      { projectId: project4.id, title: 'AWS Setup & Configuration', status: 'completed', order: 3, completedAt: new Date('2026-02-15'), dueDate: new Date('2026-02-15') },
      { projectId: project4.id, title: 'Data Migration', status: 'in_progress', order: 4, dueDate: new Date('2026-03-15') },
      { projectId: project4.id, title: 'Application Migration', status: 'pending', order: 5, dueDate: new Date('2026-04-10') },
      { projectId: project4.id, title: 'Testing & Cutover', status: 'pending', order: 6, dueDate: new Date('2026-04-30') },
    ],
  });

  const project5 = await prisma.project.create({
    data: {
      name: 'Process Automation Platform',
      description: 'Enterprise workflow automation system for HR, finance, and operations departments.',
      status: 'active',
      budget: 20000,
      clientId: jessica.id,
      managerId: sarah.id,
      startDate: new Date('2026-02-05'),
      endDate: new Date('2026-05-30'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: project5.id, title: 'Process Mapping', status: 'completed', order: 1, completedAt: new Date('2026-02-15'), dueDate: new Date('2026-02-15') },
      { projectId: project5.id, title: 'Platform Selection', status: 'completed', order: 2, completedAt: new Date('2026-02-25'), dueDate: new Date('2026-02-25') },
      { projectId: project5.id, title: 'HR Module Development', status: 'in_progress', order: 3, dueDate: new Date('2026-03-20') },
      { projectId: project5.id, title: 'Finance Module', status: 'pending', order: 4, dueDate: new Date('2026-04-15') },
      { projectId: project5.id, title: 'Operations Module', status: 'pending', order: 5, dueDate: new Date('2026-05-10') },
      { projectId: project5.id, title: 'Integration & Training', status: 'pending', order: 6, dueDate: new Date('2026-05-30') },
    ],
  });

  // Завершений проект
  const project6 = await prisma.project.create({
    data: {
      name: 'Corporate Website Redesign',
      description: 'Complete redesign of corporate website with modern design and improved performance.',
      status: 'completed',
      budget: 5000,
      clientId: robert.id,
      managerId: maria.id,
      startDate: new Date('2025-11-01'),
      endDate: new Date('2026-01-15'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: project6.id, title: 'Design', status: 'completed', order: 1, completedAt: new Date('2025-11-20'), dueDate: new Date('2025-11-20') },
      { projectId: project6.id, title: 'Development', status: 'completed', order: 2, completedAt: new Date('2025-12-15'), dueDate: new Date('2025-12-15') },
      { projectId: project6.id, title: 'Testing', status: 'completed', order: 3, completedAt: new Date('2026-01-05'), dueDate: new Date('2026-01-05') },
      { projectId: project6.id, title: 'Launch', status: 'completed', order: 4, completedAt: new Date('2026-01-15'), dueDate: new Date('2026-01-15') },
    ],
  });

  // E-commerce для Olivia
  const project7 = await prisma.project.create({
    data: {
      name: 'E-commerce Platform Upgrade',
      description: 'Upgrade existing e-commerce platform with new features and improved checkout.',
      status: 'active',
      budget: 12000,
      clientId: olivia.id,
      managerId: ivan.id,
      startDate: new Date('2026-02-15'),
      endDate: new Date('2026-05-15'),
    },
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: project7.id, title: 'Requirements & Audit', status: 'completed', order: 1, completedAt: new Date('2026-02-25'), dueDate: new Date('2026-02-25') },
      { projectId: project7.id, title: 'Design Updates', status: 'in_progress', order: 2, dueDate: new Date('2026-03-15') },
      { projectId: project7.id, title: 'Feature Development', status: 'pending', order: 3, dueDate: new Date('2026-04-15') },
      { projectId: project7.id, title: 'Testing & Launch', status: 'pending', order: 4, dueDate: new Date('2026-05-15') },
    ],
  });

  console.log(`   ✓ Created 7 projects with milestones`);

  // ============================================================================
  // ТІКЕТИ
  // ============================================================================
  console.log('🎫 Creating tickets...');

  let ticketNumber = 1;

  const ticketStatuses = ['open', 'in_progress', 'awaiting_client', 'resolved', 'closed'] as const;
  const ticketPriorities = ['low', 'normal', 'high', 'urgent'] as const;
  const ticketCategories = ['account_billing', 'technical_issue', 'data_privacy', 'feature_question', 'other'] as const;

  // Тікети Elena
  const ticket1 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Unable to export transactions to CSV',
      description: 'When I try to export my transactions to CSV, the download starts but the file is empty. I have tried different browsers and clearing cache but the issue persists.',
      status: 'in_progress',
      priority: 'high',
      category: 'technical_issue',
      clientId: elena.id,
      assignedToId: maria.id,
      slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
      createdAt: new Date('2026-02-25'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket1.id, authorId: maria.id, content: 'Hi Elena, I\'m looking into this issue. Can you tell me which browser you\'re using and the approximate number of transactions you\'re trying to export?', isInternal: false, createdAt: new Date('2026-02-25T10:30:00') },
      { ticketId: ticket1.id, authorId: elena.id, content: 'I\'m using Chrome version 122 on Windows 11. I have about 150 transactions in my account.', isInternal: false, createdAt: new Date('2026-02-25T11:15:00') },
      { ticketId: ticket1.id, authorId: maria.id, content: 'Internal: This might be related to the pagination issue we found last week. Assigning to dev team.', isInternal: true, createdAt: new Date('2026-02-25T11:45:00') },
      { ticketId: ticket1.id, authorId: maria.id, content: 'Thank you for the details. Our development team is investigating this issue. We\'ll update you within 24 hours.', isInternal: false, createdAt: new Date('2026-02-25T12:00:00') },
      { ticketId: ticket1.id, authorId: ivan.id, content: 'Internal: Found the bug. The export function doesn\'t handle transactions over 100 properly. Fix in progress.', isInternal: true, createdAt: new Date('2026-02-26T09:00:00') },
    ],
  });

  const ticket2 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Question about budget categories',
      description: 'How can I create custom budget categories? I don\'t see an option in settings. I need to track expenses by department.',
      status: 'awaiting_client',
      priority: 'normal',
      category: 'feature_question',
      clientId: elena.id,
      assignedToId: maria.id,
      slaDeadline: new Date(Date.now() + 72 * 60 * 60 * 1000),
      createdAt: new Date('2026-02-20'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket2.id, authorId: maria.id, content: 'Hi Elena! Custom budget categories are available in the Business plan and above. You can find them under Settings > Budget > Categories. Would you like me to walk you through the setup?', isInternal: false, createdAt: new Date('2026-02-20T14:00:00') },
      { ticketId: ticket2.id, authorId: elena.id, content: 'Oh, I didn\'t realize it was under Settings > Budget. Can I also import categories from a CSV file?', isInternal: false, createdAt: new Date('2026-02-20T15:30:00') },
      { ticketId: ticket2.id, authorId: maria.id, content: 'Yes! There\'s an Import button in the Categories section. You can upload a CSV with columns: name, description, color (hex code). Would you like a template file?', isInternal: false, createdAt: new Date('2026-02-21T09:00:00') },
    ],
  });

  const ticket3 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Invoice PDF not generating correctly',
      description: 'The company logo is not appearing on generated invoices. The logo is uploaded and showing in settings but missing from PDF exports.',
      status: 'resolved',
      priority: 'normal',
      category: 'technical_issue',
      clientId: elena.id,
      assignedToId: ivan.id,
      resolvedAt: new Date('2026-02-18'),
      createdAt: new Date('2026-02-15'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket3.id, authorId: ivan.id, content: 'Hi Elena, could you please share the logo file you\'re using? We need to check if the format is compatible.', isInternal: false, createdAt: new Date('2026-02-15T10:00:00') },
      { ticketId: ticket3.id, authorId: elena.id, content: 'Sure, the logo is a PNG file, 500x200 pixels. Attached.', isInternal: false, createdAt: new Date('2026-02-15T11:00:00') },
      { ticketId: ticket3.id, authorId: ivan.id, content: 'Found the issue - your logo has a transparent background which our PDF generator was not handling correctly. I\'ve pushed a fix. Can you try generating a new invoice?', isInternal: false, createdAt: new Date('2026-02-17T16:00:00') },
      { ticketId: ticket3.id, authorId: elena.id, content: 'It works perfectly now! Thank you for the quick fix!', isInternal: false, createdAt: new Date('2026-02-18T09:00:00') },
      { ticketId: ticket3.id, authorId: ivan.id, content: 'Great! Marking this as resolved. Feel free to reopen if you have any other issues.', isInternal: false, createdAt: new Date('2026-02-18T09:30:00') },
    ],
  });

  // Тікети Dmitry
  const ticket4 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'App crashing on Android 14',
      description: 'The mobile app crashes immediately after login on my Samsung Galaxy S24 running Android 14. I\'ve tried reinstalling but the issue persists.',
      status: 'in_progress',
      priority: 'urgent',
      category: 'technical_issue',
      clientId: dmitry.id,
      assignedToId: ivan.id,
      slaDeadline: new Date(Date.now() + 8 * 60 * 60 * 1000),
      createdAt: new Date('2026-02-28'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket4.id, authorId: ivan.id, content: 'Hi Dmitry, this is a critical issue. Can you provide the exact Android version and app version?', isInternal: false, createdAt: new Date('2026-02-28T08:30:00') },
      { ticketId: ticket4.id, authorId: dmitry.id, content: 'Android 14 (One UI 6.1), App version 2.3.1', isInternal: false, createdAt: new Date('2026-02-28T09:00:00') },
      { ticketId: ticket4.id, authorId: ivan.id, content: 'Internal: This is the third report of crashes on Android 14 with One UI 6. Need to escalate to development.', isInternal: true, createdAt: new Date('2026-02-28T09:15:00') },
      { ticketId: ticket4.id, authorId: ivan.id, content: 'We\'ve identified the issue - it\'s related to a compatibility problem with Samsung\'s One UI 6. A hotfix is being prepared and should be available within 4 hours.', isInternal: false, createdAt: new Date('2026-02-28T10:00:00') },
    ],
  });

  const ticket5 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Request for API documentation',
      description: 'I need access to the API documentation for integrating with our internal systems. Specifically interested in the Orders and Products endpoints.',
      status: 'resolved',
      priority: 'normal',
      category: 'feature_question',
      clientId: dmitry.id,
      assignedToId: maria.id,
      resolvedAt: new Date('2026-02-10'),
      createdAt: new Date('2026-02-08'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket5.id, authorId: maria.id, content: 'Hi Dmitry, I\'ve generated API credentials for your account. You can find the documentation at docs.veltora.io/api. Your API key has been sent to your registered email.', isInternal: false, createdAt: new Date('2026-02-09T10:00:00') },
      { ticketId: ticket5.id, authorId: dmitry.id, content: 'Perfect, received the credentials. The documentation is very comprehensive. Thanks!', isInternal: false, createdAt: new Date('2026-02-10T14:00:00') },
    ],
  });

  // Тікети Anna
  const ticket6 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Email campaign not sending',
      description: 'I scheduled an email campaign for 9 AM today but it hasn\'t been sent. The status shows "Scheduled" but no emails were delivered.',
      status: 'open',
      priority: 'high',
      category: 'technical_issue',
      clientId: anna.id,
      assignedToId: maria.id,
      slaDeadline: new Date(Date.now() + 12 * 60 * 60 * 1000),
      createdAt: new Date('2026-03-01T10:00:00'),
    },
  });

  await prisma.ticketComment.create({
    data: {
      ticketId: ticket6.id,
      authorId: maria.id,
      content: 'Hi Anna, I\'m looking into this right now. Can you provide the campaign ID or name?',
      isInternal: false,
      createdAt: new Date('2026-03-01T10:15:00'),
    },
  });

  // Тікети Michael
  const ticket7 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Request to increase storage quota',
      description: 'We\'re approaching our 100GB storage limit. Can we get an increase to 500GB? We have large database backups that need to be stored.',
      status: 'resolved',
      priority: 'normal',
      category: 'account_billing',
      clientId: michael.id,
      assignedToId: sarah.id,
      resolvedAt: new Date('2026-02-05'),
      createdAt: new Date('2026-02-03'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket7.id, authorId: sarah.id, content: 'Hi Michael, I\'ve increased your storage quota to 500GB. The change should reflect in your account within the hour. There\'s no additional charge as this is included in your Enterprise plan.', isInternal: false, createdAt: new Date('2026-02-04T09:00:00') },
      { ticketId: ticket7.id, authorId: michael.id, content: 'Confirmed, I can see the updated quota. Thank you for the quick turnaround!', isInternal: false, createdAt: new Date('2026-02-05T08:00:00') },
    ],
  });

  const ticket8 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'SSL certificate renewal',
      description: 'Our custom domain SSL certificate expires in 10 days. Need to coordinate renewal process.',
      status: 'in_progress',
      priority: 'high',
      category: 'technical_issue',
      clientId: michael.id,
      assignedToId: ivan.id,
      slaDeadline: new Date(Date.now() + 48 * 60 * 60 * 1000),
      createdAt: new Date('2026-02-27'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket8.id, authorId: ivan.id, content: 'Hi Michael, I see your SSL certificate for cloudnine-app.com expires on March 10. We can auto-renew this for you. Do you want to proceed with auto-renewal or provide a new certificate?', isInternal: false, createdAt: new Date('2026-02-27T14:00:00') },
      { ticketId: ticket8.id, authorId: michael.id, content: 'Please proceed with auto-renewal. Also, can we add wildcard support for *.cloudnine-app.com?', isInternal: false, createdAt: new Date('2026-02-27T15:00:00') },
      { ticketId: ticket8.id, authorId: ivan.id, content: 'Sure, wildcard SSL is available for Enterprise customers. I\'ll set up the renewal with wildcard support. You\'ll need to update your DNS with a new verification record. I\'ll send the details shortly.', isInternal: false, createdAt: new Date('2026-02-28T09:00:00') },
    ],
  });

  // Тікети Jessica
  const ticket9 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Need to add new team members',
      description: 'We need to add 5 new team members to our account. What\'s the process and are there any additional costs?',
      status: 'closed',
      priority: 'low',
      category: 'account_billing',
      clientId: jessica.id,
      assignedToId: sarah.id,
      resolvedAt: new Date('2026-02-12'),
      closedAt: new Date('2026-02-13'),
      createdAt: new Date('2026-02-10'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket9.id, authorId: sarah.id, content: 'Hi Jessica! Your current plan includes unlimited team members. You can add new users from Settings > Team > Invite Members. Would you like me to send invitations on your behalf?', isInternal: false, createdAt: new Date('2026-02-10T11:00:00') },
      { ticketId: ticket9.id, authorId: jessica.id, content: 'That would be great! Here are the email addresses: john.smith@enterprise.com, jane.doe@enterprise.com, bob.wilson@enterprise.com, alice.johnson@enterprise.com, charlie.brown@enterprise.com', isInternal: false, createdAt: new Date('2026-02-11T09:00:00') },
      { ticketId: ticket9.id, authorId: sarah.id, content: 'Done! Invitations have been sent to all 5 email addresses. They have 7 days to accept. Let me know if any issues arise.', isInternal: false, createdAt: new Date('2026-02-11T10:00:00') },
      { ticketId: ticket9.id, authorId: jessica.id, content: 'All team members have accepted their invitations. Thank you!', isInternal: false, createdAt: new Date('2026-02-12T16:00:00') },
    ],
  });

  // Тікет Robert
  const ticket10 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'GDPR data export request',
      description: 'As per GDPR requirements, I need to export all personal data associated with our account. Please provide the data in a machine-readable format.',
      status: 'in_progress',
      priority: 'high',
      category: 'data_privacy',
      clientId: robert.id,
      assignedToId: admin.id,
      slaDeadline: new Date(Date.now() + 72 * 60 * 60 * 1000),
      createdAt: new Date('2026-02-26'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket10.id, authorId: admin.id, content: 'Hi Robert, I\'ve received your GDPR data export request. We will prepare the export within the legal timeframe. The data will be provided in JSON format and will include: user data, transaction history, documents, and communication logs.', isInternal: false, createdAt: new Date('2026-02-26T11:00:00') },
      { ticketId: ticket10.id, authorId: admin.id, content: 'Internal: GDPR export initiated. Estimated completion: 48 hours. Need approval from compliance team.', isInternal: true, createdAt: new Date('2026-02-26T11:30:00') },
      { ticketId: ticket10.id, authorId: robert.id, content: 'Thank you. Please notify me when the export is ready.', isInternal: false, createdAt: new Date('2026-02-27T08:00:00') },
    ],
  });

  // Тікет Olivia
  const ticket11 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Payment gateway integration issue',
      description: 'Stripe payments are failing with error code: payment_intent_unexpected_state. This started happening after the latest update.',
      status: 'open',
      priority: 'urgent',
      category: 'technical_issue',
      clientId: olivia.id,
      assignedToId: ivan.id,
      slaDeadline: new Date(Date.now() + 4 * 60 * 60 * 1000),
      createdAt: new Date('2026-03-01T08:00:00'),
    },
  });

  await prisma.ticketComment.create({
    data: {
      ticketId: ticket11.id,
      authorId: ivan.id,
      content: 'Hi Olivia, this is a critical issue. I\'m escalating to our payment systems team immediately. Can you provide the payment intent ID for the failed transactions?',
      isInternal: false,
      createdAt: new Date('2026-03-01T08:15:00'),
    },
  });

  // Додаткові різноманітні тікети
  const ticket12 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Feature request: Dark mode',
      description: 'Would love to see a dark mode option in the dashboard. Working late hours and the bright interface is straining on the eyes.',
      status: 'open',
      priority: 'low',
      category: 'feature_question',
      clientId: dmitry.id,
      createdAt: new Date('2026-02-28T20:00:00'),
    },
  });

  const ticket13 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Two-factor authentication not working',
      description: 'The authenticator app codes are not being accepted. I\'ve tried multiple times with fresh codes.',
      status: 'resolved',
      priority: 'high',
      category: 'technical_issue',
      clientId: anna.id,
      assignedToId: admin.id,
      resolvedAt: new Date('2026-02-22'),
      createdAt: new Date('2026-02-21'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket13.id, authorId: admin.id, content: 'Hi Anna, this usually happens when the time on your phone is not synchronized. Can you check if your phone time is set to automatic?', isInternal: false, createdAt: new Date('2026-02-21T10:00:00') },
      { ticketId: ticket13.id, authorId: anna.id, content: 'You were right! My phone time was off by 2 minutes. Fixed it and 2FA works now. Thank you!', isInternal: false, createdAt: new Date('2026-02-22T09:00:00') },
    ],
  });

  const ticket14 = await prisma.ticket.create({
    data: {
      number: `TKT-${String(ticketNumber++).padStart(4, '0')}`,
      subject: 'Billing address update',
      description: 'We\'ve moved offices. Need to update the billing address for invoices.',
      status: 'closed',
      priority: 'low',
      category: 'account_billing',
      clientId: jessica.id,
      assignedToId: maria.id,
      resolvedAt: new Date('2026-02-08'),
      closedAt: new Date('2026-02-08'),
      createdAt: new Date('2026-02-07'),
    },
  });

  await prisma.ticketComment.createMany({
    data: [
      { ticketId: ticket14.id, authorId: maria.id, content: 'Hi Jessica, I\'d be happy to update your billing address. Please provide the new address details.', isInternal: false, createdAt: new Date('2026-02-07T11:00:00') },
      { ticketId: ticket14.id, authorId: jessica.id, content: 'New address: 123 Innovation Drive, Suite 500, Tech City, TC 90210, USA', isInternal: false, createdAt: new Date('2026-02-07T14:00:00') },
      { ticketId: ticket14.id, authorId: maria.id, content: 'Updated! The new address will appear on your next invoice.', isInternal: false, createdAt: new Date('2026-02-08T09:00:00') },
    ],
  });

  console.log(`   ✓ Created ${ticketNumber - 1} tickets with comments`);

  // ============================================================================
  // ДОКУМЕНТИ
  // ============================================================================
  console.log('📄 Creating documents...');

  // Документи для Elena
  const doc1 = await prisma.document.create({
    data: {
      title: 'Service Agreement Q1 2026',
      description: 'Annual service agreement for Premium package - includes all terms, SLA guarantees, and pricing.',
      filename: 'service-agreement-q1-2026.pdf',
      filepath: '/uploads/documents/service-agreement-q1-2026.pdf',
      mimeType: 'application/pdf',
      size: 245000,
      category: 'contract',
      tags: ['contract', '2026', 'annual'],
      ownerId: maria.id,
      watermark: true,
    },
  });

  await prisma.documentAccess.create({
    data: { documentId: doc1.id, userId: elena.id },
  });

  const doc2 = await prisma.document.create({
    data: {
      title: 'E-Commerce Redesign Proposal',
      description: 'Detailed proposal for the e-commerce platform redesign project with timeline and budget breakdown.',
      filename: 'ecommerce-redesign-proposal.pdf',
      filepath: '/uploads/documents/ecommerce-redesign-proposal.pdf',
      mimeType: 'application/pdf',
      size: 1240000,
      category: 'proposal',
      tags: ['proposal', 'ecommerce', 'redesign'],
      ownerId: maria.id,
    },
  });

  await prisma.documentAccess.create({
    data: { documentId: doc2.id, userId: elena.id },
  });

  const doc3 = await prisma.document.create({
    data: {
      title: 'February 2026 Invoice',
      description: 'Invoice for services rendered in February 2026.',
      filename: 'invoice-feb-2026.pdf',
      filepath: '/uploads/documents/invoice-feb-2026.pdf',
      mimeType: 'application/pdf',
      size: 125000,
      category: 'invoice',
      tags: ['invoice', 'february', '2026'],
      ownerId: admin.id,
      watermark: true,
    },
  });

  await prisma.documentAccess.create({
    data: { documentId: doc3.id, userId: elena.id },
  });

  // Документи для Dmitry
  const doc4 = await prisma.document.create({
    data: {
      title: 'Mobile App Technical Specification',
      description: 'Technical specification document for the Mobile App MVP project.',
      filename: 'mobile-app-tech-spec.pdf',
      filepath: '/uploads/documents/mobile-app-tech-spec.pdf',
      mimeType: 'application/pdf',
      size: 890000,
      category: 'other',
      tags: ['technical', 'mobile', 'specification'],
      ownerId: ivan.id,
    },
  });

  await prisma.documentAccess.create({
    data: { documentId: doc4.id, userId: dmitry.id },
  });

  const doc5 = await prisma.document.create({
    data: {
      title: 'API Integration Guide',
      description: 'Comprehensive guide for integrating with the Veltora API.',
      filename: 'api-integration-guide.pdf',
      filepath: '/uploads/documents/api-integration-guide.pdf',
      mimeType: 'application/pdf',
      size: 567000,
      category: 'other',
      tags: ['api', 'guide', 'integration'],
      ownerId: ivan.id,
    },
  });

  await prisma.documentAccess.createMany({
    data: [
      { documentId: doc5.id, userId: dmitry.id },
      { documentId: doc5.id, userId: michael.id },
    ],
  });

  // Документи для Michael
  const doc6 = await prisma.document.create({
    data: {
      title: 'Cloud Migration Plan',
      description: 'Detailed migration plan for moving infrastructure to AWS.',
      filename: 'cloud-migration-plan.pdf',
      filepath: '/uploads/documents/cloud-migration-plan.pdf',
      mimeType: 'application/pdf',
      size: 2340000,
      category: 'report',
      tags: ['migration', 'cloud', 'aws'],
      ownerId: ivan.id,
    },
  });

  await prisma.documentAccess.create({
    data: { documentId: doc6.id, userId: michael.id },
  });

  const doc7 = await prisma.document.create({
    data: {
      title: 'Infrastructure Assessment Report',
      description: 'Assessment of current infrastructure with recommendations.',
      filename: 'infrastructure-assessment.pdf',
      filepath: '/uploads/documents/infrastructure-assessment.pdf',
      mimeType: 'application/pdf',
      size: 1890000,
      category: 'report',
      tags: ['infrastructure', 'assessment', 'report'],
      ownerId: ivan.id,
    },
  });

  await prisma.documentAccess.create({
    data: { documentId: doc7.id, userId: michael.id },
  });

  // Документи для Jessica
  const doc8 = await prisma.document.create({
    data: {
      title: 'Process Automation Roadmap',
      description: 'Strategic roadmap for enterprise process automation implementation.',
      filename: 'automation-roadmap.pdf',
      filepath: '/uploads/documents/automation-roadmap.pdf',
      mimeType: 'application/pdf',
      size: 1560000,
      category: 'proposal',
      tags: ['automation', 'roadmap', 'enterprise'],
      ownerId: sarah.id,
    },
  });

  await prisma.documentAccess.create({
    data: { documentId: doc8.id, userId: jessica.id },
  });

  console.log(`   ✓ Created 8 documents with access grants`);

  // ============================================================================
  // ЗАМОВЛЕННЯ
  // ============================================================================
  console.log('🛒 Creating orders...');

  let orderNumber = 1;

  await prisma.order.create({
    data: {
      number: `ORD-2601-${String(orderNumber++).padStart(4, '0')}`,
      userId: elena.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'enterprise', name: 'Enterprise Package', price: 9999, quantity: 1 },
        { productId: 'seo', name: 'SEO Optimization', price: 1500, quantity: 1 },
      ])),
      subtotal: 11499,
      discount: 1149.90,
      total: 10349.10,
      status: 'completed',
      paymentMethod: 'balance',
      createdAt: new Date('2026-01-05'),
    },
  });

  await prisma.order.create({
    data: {
      number: `ORD-2601-${String(orderNumber++).padStart(4, '0')}`,
      userId: elena.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'ecommerce', name: 'E-commerce Platform', price: 12000, quantity: 1 },
        { productId: 'uiux', name: 'UI/UX Design', price: 3500, quantity: 1 },
      ])),
      subtotal: 15500,
      discount: 0,
      total: 15500,
      status: 'completed',
      paymentMethod: 'balance',
      createdAt: new Date('2026-01-25'),
    },
  });

  await prisma.order.create({
    data: {
      number: `ORD-2602-${String(orderNumber++).padStart(4, '0')}`,
      userId: dmitry.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'mobile', name: 'Mobile App Development', price: 15000, quantity: 1 },
      ])),
      subtotal: 15000,
      discount: 0,
      total: 15000,
      status: 'completed',
      paymentMethod: 'balance',
      createdAt: new Date('2026-02-05'),
    },
  });

  await prisma.order.create({
    data: {
      number: `ORD-2602-${String(orderNumber++).padStart(4, '0')}`,
      userId: anna.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'business', name: 'Business Package', price: 2999, quantity: 1 },
        { productId: 'seo', name: 'SEO Optimization', price: 1500, quantity: 3 },
      ])),
      subtotal: 7499,
      discount: 749.90,
      total: 6749.10,
      status: 'completed',
      paymentMethod: 'card',
      createdAt: new Date('2026-01-15'),
    },
  });

  await prisma.order.create({
    data: {
      number: `ORD-2601-${String(orderNumber++).padStart(4, '0')}`,
      userId: michael.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'enterprise', name: 'Enterprise Package', price: 9999, quantity: 1 },
        { productId: 'cloud', name: 'Cloud Migration', price: 8000, quantity: 1 },
        { productId: 'consulting', name: 'Technical Consulting (20 hours)', price: 4000, quantity: 1 },
      ])),
      subtotal: 21999,
      discount: 2199.90,
      total: 19799.10,
      status: 'completed',
      paymentMethod: 'balance',
      createdAt: new Date('2026-01-10'),
    },
  });

  await prisma.order.create({
    data: {
      number: `ORD-2602-${String(orderNumber++).padStart(4, '0')}`,
      userId: jessica.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'enterprise', name: 'Enterprise Package', price: 9999, quantity: 1 },
      ])),
      subtotal: 9999,
      discount: 0,
      total: 9999,
      status: 'completed',
      paymentMethod: 'balance',
      createdAt: new Date('2026-02-05'),
    },
  });

  await prisma.order.create({
    data: {
      number: `ORD-2602-${String(orderNumber++).padStart(4, '0')}`,
      userId: olivia.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'ecommerce', name: 'E-commerce Platform', price: 12000, quantity: 1 },
      ])),
      subtotal: 12000,
      discount: 0,
      total: 12000,
      status: 'processing',
      paymentMethod: 'balance',
      createdAt: new Date('2026-02-15'),
    },
  });

  await prisma.order.create({
    data: {
      number: `ORD-2602-${String(orderNumber++).padStart(4, '0')}`,
      userId: robert.id,
      items: JSON.parse(JSON.stringify([
        { productId: 'website', name: 'Website Development', price: 5000, quantity: 1 },
        { productId: 'uiux', name: 'UI/UX Design', price: 3500, quantity: 1 },
      ])),
      subtotal: 8500,
      discount: 0,
      total: 8500,
      status: 'completed',
      paymentMethod: 'card',
      createdAt: new Date('2025-11-01'),
    },
  });

  console.log(`   ✓ Created ${orderNumber - 1} orders`);

  // ============================================================================
  // ВІДГУКИ
  // ============================================================================
  console.log('⭐ Creating reviews...');

  // Схвалені відгуки
  await prisma.review.create({
    data: {
      authorId: elena.id,
      rating: 5,
      text: 'The portal has completely transformed how we manage our projects. Real-time updates, instant access to documents — it\'s exactly what we needed. The team is incredibly responsive and professional.',
      projectId: project1.id,
      status: 'approved',
      reviewedById: admin.id,
      reviewedAt: new Date('2026-02-10'),
      createdAt: new Date('2026-02-08'),
    },
  });

  await prisma.review.create({
    data: {
      authorId: michael.id,
      rating: 5,
      text: 'Outstanding service! The cloud migration project was handled flawlessly. Zero downtime, as promised. The technical expertise of the team is remarkable.',
      projectId: project4.id,
      status: 'approved',
      reviewedById: admin.id,
      reviewedAt: new Date('2026-02-15'),
      createdAt: new Date('2026-02-14'),
    },
  });

  await prisma.review.create({
    data: {
      authorId: robert.id,
      rating: 5,
      text: 'Fantastic experience from start to finish. Our new website looks amazing and performs incredibly well. The attention to detail in the design phase was impressive.',
      projectId: project6.id,
      status: 'approved',
      reviewedById: maria.id,
      reviewedAt: new Date('2026-01-20'),
      createdAt: new Date('2026-01-18'),
    },
  });

  await prisma.review.create({
    data: {
      authorId: anna.id,
      rating: 4,
      text: 'Great marketing automation platform! The team understood our requirements perfectly. Would have given 5 stars but the initial setup took a bit longer than expected.',
      projectId: project3.id,
      status: 'approved',
      reviewedById: admin.id,
      reviewedAt: new Date('2026-02-20'),
      createdAt: new Date('2026-02-18'),
    },
  });

  await prisma.review.create({
    data: {
      authorId: jessica.id,
      rating: 5,
      text: 'The process automation platform has saved us countless hours. The HR module alone has improved our efficiency by 50%. Highly recommend their enterprise solutions.',
      status: 'approved',
      reviewedById: maria.id,
      reviewedAt: new Date('2026-02-25'),
      createdAt: new Date('2026-02-24'),
    },
  });

  await prisma.review.create({
    data: {
      authorId: dmitry.id,
      rating: 4,
      text: 'The mobile app development is going great. The prototype looks fantastic and the team is very communicative. Looking forward to the full release.',
      projectId: project2.id,
      status: 'approved',
      reviewedById: ivan.id,
      reviewedAt: new Date('2026-02-22'),
      createdAt: new Date('2026-02-20'),
    },
  });

  // Очікуючі на модерацію відгуки
  await prisma.review.create({
    data: {
      authorId: olivia.id,
      rating: 5,
      text: 'Just started working with Veltora on our e-commerce upgrade. The initial assessment was thorough and the team clearly knows what they\'re doing. Excited to see the results!',
      projectId: project7.id,
      status: 'pending',
      createdAt: new Date('2026-02-28'),
    },
  });

  await prisma.review.create({
    data: {
      authorId: elena.id,
      rating: 5,
      text: 'Second review for a second project. The consistency in quality is remarkable. Every interaction with the team has been positive.',
      status: 'pending',
      createdAt: new Date('2026-03-01'),
    },
  });

  console.log(`   ✓ Created 8 reviews`);

  // ============================================================================
  // СПОВІЩЕННЯ
  // ============================================================================
  console.log('🔔 Creating notifications...');

  const notificationData = [
    // Elena notifications
    { userId: elena.id, type: 'ticket', title: 'Ticket Update', message: 'Maria responded to your ticket "Unable to export transactions"', link: '/tickets/1', read: false },
    { userId: elena.id, type: 'project', title: 'Milestone Completed', message: 'Design phase of E-Commerce Redesign is complete', link: '/projects/1', read: false },
    { userId: elena.id, type: 'document', title: 'New Document', message: 'February invoice is now available', link: '/documents', read: true },
    { userId: elena.id, type: 'announcement', title: 'New Feature', message: 'PDF export is now available for all reports', read: true },

    // Dmitry notifications
    { userId: dmitry.id, type: 'ticket', title: 'Urgent: App Crash', message: 'Your urgent ticket is being investigated', link: '/tickets/4', read: false },
    { userId: dmitry.id, type: 'project', title: 'Project Update', message: 'Prototype development is in progress', link: '/projects/2', read: false },
    { userId: dmitry.id, type: 'system', title: 'Security Alert', message: 'New login detected from Chrome on Windows', read: true },

    // Anna notifications
    { userId: anna.id, type: 'ticket', title: 'New Ticket', message: 'Maria is looking into your email campaign issue', link: '/tickets/6', read: false },
    { userId: anna.id, type: 'project', title: 'Milestone Update', message: 'Email Integration is now in progress', link: '/projects/3', read: false },

    // Michael notifications
    { userId: michael.id, type: 'ticket', title: 'SSL Certificate', message: 'Ivan responded about SSL renewal', link: '/tickets/8', read: false },
    { userId: michael.id, type: 'document', title: 'New Document', message: 'Cloud Migration Plan is ready for review', link: '/documents', read: false },
    { userId: michael.id, type: 'project', title: 'Data Migration Started', message: 'Data migration phase has begun', link: '/projects/4', read: true },

    // Jessica notifications
    { userId: jessica.id, type: 'project', title: 'Module Progress', message: 'HR Module development is underway', link: '/projects/5', read: false },

    // Olivia notifications
    { userId: olivia.id, type: 'ticket', title: 'Payment Issue', message: 'Ivan is investigating the payment gateway issue', link: '/tickets/11', read: false },
    { userId: olivia.id, type: 'project', title: 'Design Phase', message: 'Design updates are in progress', link: '/projects/7', read: false },

    // Robert notifications
    { userId: robert.id, type: 'ticket', title: 'GDPR Export', message: 'Your data export request is being processed', link: '/tickets/10', read: false },
  ];

  for (const notification of notificationData) {
    await prisma.notification.create({
      data: {
        ...notification,
        type: notification.type as any,
        createdAt: randomDate(new Date('2026-02-25'), new Date()),
      },
    });
  }

  console.log(`   ✓ Created ${notificationData.length} notifications`);

  // ============================================================================
  // ОГОЛОШЕННЯ
  // ============================================================================
  console.log('📢 Creating announcements...');

  await prisma.announcement.createMany({
    data: [
      {
        title: 'New Feature: PDF Export',
        content: 'We\'ve added the ability to export your reports directly to PDF. Check it out in the Reports section! This feature includes:\n\n- Custom formatting options\n- Company branding\n- Password protection for sensitive documents\n\nLet us know what you think!',
        visibility: 'client',
        pinned: true,
        authorId: admin.id,
        publishedAt: new Date('2026-02-28'),
      },
      {
        title: 'Scheduled Maintenance - March 5',
        content: 'We will be performing scheduled maintenance on March 5 from 2:00 AM to 4:00 AM UTC. During this time, the portal may be temporarily unavailable.\n\n**What to expect:**\n- Brief service interruption\n- Improved performance after maintenance\n- No data loss\n\nWe apologize for any inconvenience.',
        visibility: 'client',
        pinned: true,
        authorId: admin.id,
        publishedAt: new Date('2026-03-01'),
      },
      {
        title: 'New Dashboard Analytics',
        content: 'We\'ve completely redesigned the analytics dashboard with new insights and visualizations. Features include:\n\n- Real-time data updates\n- Customizable widgets\n- Export to Excel/CSV\n- Comparative analysis',
        visibility: 'client',
        pinned: false,
        authorId: admin.id,
        publishedAt: new Date('2026-02-15'),
      },
      {
        title: 'API Version 2.0 Released',
        content: 'We\'re excited to announce API v2.0 with improved performance and new endpoints. Key changes:\n\n- GraphQL support\n- Webhook integrations\n- Rate limiting improvements\n- New authentication methods\n\nV1.0 will be deprecated on June 1, 2026.',
        visibility: 'client',
        pinned: false,
        authorId: admin.id,
        publishedAt: new Date('2026-02-01'),
      },
      {
        title: 'Internal: Q1 Targets Update',
        content: 'Team, we\'ve achieved 85% of our Q1 targets. Great work! Key metrics:\n\n- Customer satisfaction: 94%\n- Response time: under 2 hours\n- Project delivery: 92% on time\n\nLet\'s push for 100% in the remaining weeks!',
        visibility: 'internal',
        pinned: false,
        authorId: admin.id,
        publishedAt: new Date('2026-02-20'),
      },
    ],
  });

  console.log(`   ✓ Created 5 announcements`);

  // ============================================================================
  // БАЗА ЗНАНЬ
  // ============================================================================
  console.log('📚 Creating knowledge base...');

  const kbGettingStarted = await prisma.kBCategory.create({
    data: {
      name: 'Getting Started',
      slug: 'getting-started',
      description: 'Learn the basics of using the portal',
      icon: 'BookOpen',
      order: 1,
    },
  });

  const kbBilling = await prisma.kBCategory.create({
    data: {
      name: 'Account & Billing',
      slug: 'account-billing',
      description: 'Manage your account and billing information',
      icon: 'CreditCard',
      order: 2,
    },
  });

  const kbTechnical = await prisma.kBCategory.create({
    data: {
      name: 'Technical Support',
      slug: 'technical-support',
      description: 'Technical guides and troubleshooting',
      icon: 'Settings',
      order: 3,
    },
  });

  const kbApi = await prisma.kBCategory.create({
    data: {
      name: 'API & Integrations',
      slug: 'api-integrations',
      description: 'API documentation and integration guides',
      icon: 'Code',
      order: 4,
    },
  });

  await prisma.kBArticle.createMany({
    data: [
      // Getting Started
      {
        categoryId: kbGettingStarted.id,
        title: 'How to submit a support ticket',
        slug: 'how-to-submit-support-ticket',
        content: '# How to Submit a Support Ticket\n\nSubmitting a support ticket is easy and ensures your issue gets proper attention.\n\n## Steps\n\n1. Click on **"Tickets"** in the sidebar\n2. Click the **"New Ticket"** button\n3. Fill in the subject and description\n4. Select priority and category\n5. Click **"Submit"**\n\n## Tips for Faster Resolution\n\n- Be specific in your description\n- Include any error messages\n- Attach screenshots if relevant\n- Set appropriate priority\n\nYou will receive email notifications when your ticket is updated.',
        excerpt: 'Learn how to create and submit a support ticket',
        published: true,
        views: 234,
        helpful: 45,
        notHelpful: 2,
        authorId: admin.id,
      },
      {
        categoryId: kbGettingStarted.id,
        title: 'Navigating your dashboard',
        slug: 'navigating-dashboard',
        content: '# Navigating Your Dashboard\n\nThe dashboard provides an overview of your account activity and quick access to key features.\n\n## Overview Section\n\nAt the top, you\'ll see:\n- **Active Projects** count\n- **Open Tickets** status\n- **Wallet Balance**\n- **Recent Activity**\n\n## Quick Actions\n\nUse the quick action buttons to:\n- Create a new ticket\n- View documents\n- Check project status\n- Contact support\n\n## Customization\n\nYou can customize your dashboard by clicking the gear icon in the top right corner.',
        excerpt: 'Overview of the dashboard features',
        published: true,
        views: 567,
        helpful: 89,
        notHelpful: 5,
        authorId: admin.id,
      },
      {
        categoryId: kbGettingStarted.id,
        title: 'Understanding project milestones',
        slug: 'understanding-project-milestones',
        content: '# Understanding Project Milestones\n\nMilestones help track project progress and ensure timely delivery.\n\n## Milestone Statuses\n\n- **Pending**: Not yet started\n- **In Progress**: Currently being worked on\n- **Completed**: Finished and approved\n- **Overdue**: Past due date\n\n## Viewing Milestones\n\n1. Go to Projects\n2. Select your project\n3. Click on the Timeline tab\n\n## Notifications\n\nYou\'ll receive notifications when:\n- A milestone is completed\n- A milestone is approaching its due date\n- There are updates to milestone status',
        excerpt: 'How milestones work in your projects',
        published: true,
        views: 189,
        helpful: 34,
        notHelpful: 1,
        authorId: admin.id,
      },

      // Billing
      {
        categoryId: kbBilling.id,
        title: 'Managing your profile',
        slug: 'managing-profile',
        content: '# Managing Your Profile\n\nKeep your profile information up to date for better communication.\n\n## How to Update\n\n1. Click on your avatar in the top right\n2. Select **"Profile settings"**\n3. Update your information\n4. Click **"Save changes"**\n\n## What You Can Update\n\n- Profile picture\n- Display name\n- Contact information\n- Notification preferences\n- Password\n\n## Security\n\nWe recommend:\n- Using a strong password\n- Enabling two-factor authentication\n- Reviewing connected devices regularly',
        excerpt: 'How to update your personal information',
        published: true,
        views: 456,
        helpful: 78,
        notHelpful: 3,
        authorId: admin.id,
      },
      {
        categoryId: kbBilling.id,
        title: 'Understanding your wallet',
        slug: 'understanding-wallet',
        content: '# Understanding Your Wallet\n\nYour wallet is a convenient way to manage payments and track spending.\n\n## Adding Funds\n\n1. Go to **Wallet** page\n2. Click **"Add Funds"**\n3. Choose amount or enter custom\n4. Complete payment\n\n## Payment Methods\n\n- Credit/Debit cards\n- Bank transfer\n- PayPal\n\n## Transaction History\n\nView all transactions:\n- Deposits\n- Purchases\n- Refunds\n\n## Benefits\n\n- Faster checkout\n- 5% bonus on deposits over $1000\n- Easy expense tracking',
        excerpt: 'How to use your wallet for payments',
        published: true,
        views: 345,
        helpful: 67,
        notHelpful: 4,
        authorId: admin.id,
      },
      {
        categoryId: kbBilling.id,
        title: 'Viewing and downloading invoices',
        slug: 'viewing-downloading-invoices',
        content: '# Viewing and Downloading Invoices\n\nAccess your invoices anytime from the Documents section.\n\n## Finding Invoices\n\n1. Go to **Documents**\n2. Filter by **Category: Invoice**\n3. Click on the invoice to view\n\n## Download Options\n\n- PDF format\n- CSV export for accounting\n\n## Invoice Details\n\nEach invoice includes:\n- Invoice number\n- Date and due date\n- Itemized charges\n- Payment status\n- Tax information\n\n## Automatic Invoices\n\nInvoices are automatically generated on the 1st of each month.',
        excerpt: 'How to access and download your invoices',
        published: true,
        views: 234,
        helpful: 45,
        notHelpful: 2,
        authorId: admin.id,
      },

      // Technical
      {
        categoryId: kbTechnical.id,
        title: 'Troubleshooting login issues',
        slug: 'troubleshooting-login-issues',
        content: '# Troubleshooting Login Issues\n\nCan\'t log in? Try these solutions.\n\n## Common Issues\n\n### Forgot Password\n1. Click "Forgot password?" on login page\n2. Enter your email\n3. Check your inbox for reset link\n\n### 2FA Not Working\n- Ensure your phone time is synchronized\n- Try backup codes if available\n- Contact support for reset\n\n### Account Locked\nAccounts lock after 5 failed attempts. Wait 30 minutes or contact support.\n\n### Browser Issues\n- Clear cache and cookies\n- Try incognito mode\n- Update your browser\n\n## Still Need Help?\n\nContact support with:\n- Your email address\n- Error messages (if any)\n- Browser and device info',
        excerpt: 'Solutions for common login problems',
        published: true,
        views: 678,
        helpful: 123,
        notHelpful: 8,
        authorId: admin.id,
      },
      {
        categoryId: kbTechnical.id,
        title: 'Browser compatibility',
        slug: 'browser-compatibility',
        content: '# Browser Compatibility\n\nOur platform works best on modern browsers.\n\n## Supported Browsers\n\n| Browser | Minimum Version |\n|---------|----------------|\n| Chrome | 90+ |\n| Firefox | 88+ |\n| Safari | 14+ |\n| Edge | 90+ |\n\n## Not Supported\n\n- Internet Explorer\n- Opera Mini\n- Browsers older than 2 years\n\n## Known Issues\n\n### Safari\n- File uploads may require two clicks\n\n### Firefox\n- PDF preview may load slower\n\n## Best Experience\n\nWe recommend Chrome or Edge for the best experience.',
        excerpt: 'Which browsers work with our platform',
        published: true,
        views: 123,
        helpful: 22,
        notHelpful: 1,
        authorId: admin.id,
      },

      // API
      {
        categoryId: kbApi.id,
        title: 'Getting started with the API',
        slug: 'getting-started-api',
        content: '# Getting Started with the API\n\nOur REST API allows you to integrate with your systems.\n\n## Authentication\n\nAll requests require an API key in the header:\n\n```\nAuthorization: Bearer YOUR_API_KEY\n```\n\n## Base URL\n\n```\nhttps://api.veltora.io/v1\n```\n\n## Rate Limits\n\n- Standard: 100 requests/minute\n- Enterprise: 1000 requests/minute\n\n## Quick Start\n\n```javascript\nconst response = await fetch(\'https://api.veltora.io/v1/projects\', {\n  headers: {\n    \'Authorization\': \'Bearer YOUR_API_KEY\'\n  }\n});\nconst projects = await response.json();\n```\n\n## Documentation\n\nFull documentation: docs.veltora.io/api',
        excerpt: 'Quick start guide for API integration',
        published: true,
        views: 456,
        helpful: 89,
        notHelpful: 4,
        authorId: admin.id,
      },
      {
        categoryId: kbApi.id,
        title: 'Webhook configuration',
        slug: 'webhook-configuration',
        content: '# Webhook Configuration\n\nReceive real-time notifications when events occur.\n\n## Supported Events\n\n- `ticket.created`\n- `ticket.updated`\n- `project.milestone.completed`\n- `document.uploaded`\n- `payment.received`\n\n## Setup\n\n1. Go to Settings > Integrations\n2. Click "Add Webhook"\n3. Enter your endpoint URL\n4. Select events to subscribe\n5. Save\n\n## Payload Example\n\n```json\n{\n  "event": "ticket.created",\n  "timestamp": "2026-03-01T10:00:00Z",\n  "data": {\n    "id": "tkt_123",\n    "subject": "New ticket"\n  }\n}\n```\n\n## Security\n\nAll webhooks include a signature header for verification.',
        excerpt: 'How to set up and use webhooks',
        published: true,
        views: 234,
        helpful: 45,
        notHelpful: 2,
        authorId: admin.id,
      },
    ],
  });

  console.log(`   ✓ Created 4 categories with 10 articles`);

  // ============================================================================
  // FEATURE FLAGS
  // ============================================================================
  console.log('🚩 Creating feature flags...');

  await prisma.featureFlag.createMany({
    data: [
      { key: 'dark_mode', enabled: true, rolloutPercentage: 100, description: 'Dark mode theme option' },
      { key: 'push_notifications', enabled: false, rolloutPercentage: 0, description: 'Web push notifications' },
      { key: 'email_reply_parsing', enabled: false, rolloutPercentage: 0, description: 'Parse email replies into ticket comments' },
      { key: 'advanced_analytics', enabled: true, rolloutPercentage: 50, enabledForRoles: ['admin', 'manager'], description: 'Advanced analytics dashboard' },
      { key: 'announcement_scheduling', enabled: true, rolloutPercentage: 100, description: 'Schedule announcements for future publication' },
      { key: 'document_watermarking', enabled: true, rolloutPercentage: 100, description: 'Watermark downloaded documents' },
      { key: 'mfa_required_managers', enabled: true, rolloutPercentage: 100, description: 'Require MFA for managers' },
      { key: 'ai_ticket_suggestions', enabled: false, rolloutPercentage: 25, description: 'AI-powered ticket response suggestions' },
      { key: 'bulk_operations', enabled: true, rolloutPercentage: 100, description: 'Bulk operations on tickets and documents' },
      { key: 'api_v2', enabled: true, rolloutPercentage: 100, description: 'API version 2.0 endpoints' },
    ],
  });

  console.log(`   ✓ Created 10 feature flags`);

  // ============================================================================
  // НАЛАШТУВАННЯ КОМПАНІЇ
  // ============================================================================
  console.log('⚙️  Creating company settings...');

  await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      companyName: 'Veltora',
      brandColor: '#4f6ef7',
      supportEmail: 'support@veltora.io',
      footerText: '© 2026 Veltora Technologies LLC. All rights reserved.',
    },
  });

  console.log(`   ✓ Created company settings`);

  // ============================================================================
  // АУДИТ ЛОГИ
  // ============================================================================
  console.log('📋 Creating audit logs...');

  const auditActions = [
    { userId: admin.id, action: 'user.create', entityType: 'User', result: 'success' },
    { userId: maria.id, action: 'ticket.assign', entityType: 'Ticket', result: 'success' },
    { userId: elena.id, action: 'document.download', entityType: 'Document', result: 'success' },
    { userId: ivan.id, action: 'project.update', entityType: 'Project', result: 'success' },
    { userId: admin.id, action: 'settings.update', entityType: 'Settings', result: 'success' },
    { userId: dmitry.id, action: 'auth.login', entityType: 'Session', result: 'success' },
    { userId: anna.id, action: 'wallet.deposit', entityType: 'Transaction', result: 'success' },
    { userId: michael.id, action: 'document.view', entityType: 'Document', result: 'success' },
    { userId: null, action: 'auth.login_failed', entityType: 'Session', result: 'failure' },
    { userId: sarah.id, action: 'ticket.comment', entityType: 'Ticket', result: 'success' },
  ];

  for (const audit of auditActions) {
    await prisma.auditLog.create({
      data: {
        ...audit,
        ipAddress: `192.168.1.${randomInt(1, 255)}`,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0',
        createdAt: randomDate(new Date('2026-02-01'), new Date()),
      },
    });
  }

  console.log(`   ✓ Created ${auditActions.length} audit logs`);

  // ============================================================================
  // ПІДСУМОК
  // ============================================================================
  console.log('\n' + '='.repeat(60));
  console.log('✅ Database seeded successfully!');
  console.log('='.repeat(60));
  console.log('\n📌 Demo accounts:\n');
  console.log('   ADMIN:');
  console.log('   └─ admin@veltora.io / admin123');
  console.log('\n   MANAGERS:');
  console.log('   ├─ maria@veltora.io / manager123 (Quick Login)');
  console.log('   ├─ ivan@veltora.io / manager123');
  console.log('   └─ sarah@veltora.io / manager123');
  console.log('\n   CLIENTS:');
  console.log('   ├─ elena.bondar@gmail.com / client123 (Quick Login, Balance: $38,000)');
  console.log('   ├─ dmitry.koval@outlook.com / client123 (Balance: $17,000)');
  console.log('   ├─ anna.white@company.com / client123 (Balance: $11,500)');
  console.log('   ├─ michael.chen@startup.io / client123 (Balance: $52,000)');
  console.log('   ├─ jessica.miller@enterprise.com / client123 (Balance: $25,000)');
  console.log('   ├─ robert.taylor@fintech.co / client123 (Balance: $6,500)');
  console.log('   └─ olivia.brown@retail.com / client123 (Balance: $23,000)');
  console.log('\n' + '='.repeat(60) + '\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
