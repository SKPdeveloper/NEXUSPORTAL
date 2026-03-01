# NEXUSPORTAL

A comprehensive client portal built with the PERN stack (PostgreSQL, Express, React, Node.js). Designed for agencies and service providers to manage client relationships, projects, support tickets, documents, and billing in one unified platform.

## Tech Stack

### Frontend
- **React 19** with TypeScript 5.9
- **Vite 7** for fast development and optimized builds
- **TailwindCSS 4** for utility-first styling
- **Zustand 5** for lightweight state management
- **Radix UI** for accessible, unstyled component primitives
- **Framer Motion** for smooth animations
- **Recharts** for data visualization and charts
- **TipTap** for rich text editing
- **i18next** for internationalization (EN/UK/RU)
- **React Router 7** for client-side routing
- **Lucide React** for icons

### Backend
- **Express 4** REST API
- **Prisma 5** ORM with PostgreSQL
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Multer** for file uploads
- **Helmet** for security headers
- **express-rate-limit** for API rate limiting
- **Zod** for request validation
- **tsx** for TypeScript execution with hot-reload

### Database
- **PostgreSQL** with comprehensive relational schema
- Full audit logging
- Session management
- Feature flags support

## Features

### User Management & Authentication
- Role-based access control (Client, Manager, Admin)
- User statuses: Active, Inactive, Pending
- Session management with token-based auth
- MFA support (TOTP)
- Password hashing with bcrypt
- Profile management with avatars

### Project Management
- Full project lifecycle: Draft → Pending Approval → Active → Completed
- Milestone tracking with statuses (Pending, In Progress, Completed, Overdue)
- Progress calculation based on milestone completion
- Budget tracking
- Start/End date management
- Project comments with client visibility toggle
- Document attachments per project
- Client and Manager assignment

### Support Tickets
- Ticket numbering system
- Priority levels: Low, Normal, High, Urgent
- Status workflow: Open → In Progress → Awaiting Client → Resolved → Closed
- Categories: Account/Billing, Technical Issue, Data Privacy, Feature Question, Other
- SLA deadline tracking
- File attachments
- Internal comments (hidden from clients)
- Ticket assignment to managers

### Document Management
- Secure file storage with Multer
- Document versioning
- Categories: Contract, Invoice, Report, Proposal, Other
- Tag support
- Access control with expiration dates
- Watermark option
- Document sharing between users
- Project document attachments

### Wallet & Billing
- Virtual wallet system
- Transaction types: Deposit, Purchase, Refund, Project Reserve/Release
- Order management
- Order statuses: Pending, Processing, Completed, Cancelled, Refunded
- Discount support

### Product Catalog
- Package and Service product types
- Feature lists
- Popular product highlighting
- Active/Inactive status
- Custom ordering

### Knowledge Base
- Article categories with icons
- Slug-based URLs
- View counting
- Helpful/Not Helpful voting
- Publish/Draft status
- Rich text content

### Notifications
- Real-time notification system
- Types: Ticket, Document, Project, Announcement, System
- Read/Unread tracking
- Deep linking to related content

### Announcements
- Public, Client-only, or Internal visibility
- Pin support
- Scheduled publishing
- Expiration dates

### Reviews
- 1-5 star rating system
- Moderation workflow: Pending → Approved/Rejected
- Project association
- Moderator tracking

### Admin Features
- Comprehensive audit logging
- Action tracking with IP addresses
- Entity change history
- Feature flags with rollout percentages
- Role-based feature enabling
- Company settings (branding, colors, emails)

## User Roles

### Client
- View own projects and milestones
- Create draft projects for approval
- Submit tickets and track status
- Access shared documents
- Manage wallet and view transactions
- Browse knowledge base
- Submit reviews
- Receive notifications

### Manager
- Full project management
- Ticket assignment and resolution
- Document management and sharing
- Milestone updates
- Internal commenting
- Client management
- View audit logs

### Admin
- All manager capabilities
- User role management
- Feature flag control
- Company settings
- System announcements
- Full audit access
- Product catalog management

## UI/UX Design

### Layout
- Responsive sidebar navigation
- Collapsible menu for mobile
- Breadcrumb navigation
- Toast notifications
- Modal dialogs with Radix primitives

### Components
- Data tables with sorting and pagination
- Form validation with inline errors
- Loading skeletons
- Empty states
- Error boundaries
- Dropdown menus
- Tabs and accordions
- Date pickers
- File upload zones
- Rich text editor

### Theming
- Dark/Light mode support
- Customizable brand colors
- Consistent spacing and typography
- Icon system with Lucide

### Accessibility
- Radix UI primitives for ARIA compliance
- Keyboard navigation
- Focus management
- Screen reader support

## Project Structure

```
NEXUSPORTAL/
├── src/                    # Frontend source
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components
│   ├── stores/             # Zustand state stores
│   ├── services/           # API service layer
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   ├── i18n/               # Internationalization
│   └── types/              # TypeScript definitions
├── server/                 # Backend source
│   ├── src/
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── config/         # Configuration
│   │   └── index.ts        # Server entry point
│   └── prisma/
│       └── schema.prisma   # Database schema
├── public/                 # Static assets
└── uploads/                # User uploaded files
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Current user info

### Users
- `GET /api/v1/users` - List users (Admin/Manager)
- `GET /api/v1/users/:id` - Get user details
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user

### Projects
- `GET /api/v1/projects` - List projects
- `GET /api/v1/projects/:id` - Get project details
- `POST /api/v1/projects` - Create project
- `PUT /api/v1/projects/:id` - Update project
- `DELETE /api/v1/projects/:id` - Delete project
- `POST /api/v1/projects/:id/milestones` - Add milestone
- `PUT /api/v1/projects/:id/milestones/:mid` - Update milestone
- `DELETE /api/v1/projects/:id/milestones/:mid` - Delete milestone
- `POST /api/v1/projects/:id/comments` - Add comment
- `POST /api/v1/projects/:id/documents` - Attach document
- `DELETE /api/v1/projects/:id/documents/:did` - Detach document

### Tickets
- `GET /api/v1/tickets` - List tickets
- `GET /api/v1/tickets/:id` - Get ticket details
- `POST /api/v1/tickets` - Create ticket
- `PUT /api/v1/tickets/:id` - Update ticket
- `POST /api/v1/tickets/:id/comments` - Add comment
- `POST /api/v1/tickets/:id/attachments` - Add attachment

### Documents
- `GET /api/v1/documents` - List documents
- `GET /api/v1/documents/:id` - Get document details
- `POST /api/v1/documents` - Upload document
- `PUT /api/v1/documents/:id` - Update document
- `DELETE /api/v1/documents/:id` - Delete document
- `GET /api/v1/documents/:id/download` - Download file
- `POST /api/v1/documents/:id/share` - Share document

### Wallet
- `GET /api/v1/wallet` - Get balance and transactions
- `POST /api/v1/wallet/deposit` - Add funds

### Products
- `GET /api/v1/products` - List products
- `POST /api/v1/products` - Create product (Admin)
- `PUT /api/v1/products/:id` - Update product (Admin)

### Orders
- `GET /api/v1/orders` - List orders
- `POST /api/v1/orders` - Create order
- `PUT /api/v1/orders/:id` - Update order status

### Knowledge Base
- `GET /api/v1/kb/categories` - List categories
- `GET /api/v1/kb/articles` - List articles
- `GET /api/v1/kb/articles/:slug` - Get article

### Notifications
- `GET /api/v1/notifications` - List notifications
- `PUT /api/v1/notifications/:id/read` - Mark as read
- `PUT /api/v1/notifications/read-all` - Mark all as read

### Reviews
- `GET /api/v1/reviews` - List reviews
- `POST /api/v1/reviews` - Submit review
- `PUT /api/v1/reviews/:id` - Moderate review (Manager/Admin)

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:3001/api/v1
```

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/nexusportal
JWT_SECRET=your-secret-key
PORT=3001
CORS_ORIGIN=http://localhost:3004,http://localhost:5173
UPLOAD_DIR=./uploads
```

## Installation

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- npm or yarn

### Setup

1. Clone the repository
```bash
git clone https://github.com/SKPdeveloper/NEXUSPORTAL.git
cd NEXUSPORTAL
```

2. Install frontend dependencies
```bash
npm install
```

3. Install backend dependencies
```bash
cd server
npm install
```

4. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your database credentials
```

5. Run database migrations
```bash
npx prisma migrate dev
```

6. Seed the database (optional)
```bash
npx prisma db seed
```

7. Start the development servers

Backend:
```bash
cd server
npm run dev
```

Frontend:
```bash
npm run dev
```

## Database Schema

The application uses a comprehensive PostgreSQL schema with the following main entities:

- **User** - User accounts with roles and authentication
- **Session** - Active user sessions
- **Ticket** - Support tickets with comments and attachments
- **Document** - File storage with versioning and access control
- **Project** - Project management with milestones
- **Milestone** - Project milestone tracking
- **WalletTransaction** - Financial transactions
- **Order** - Purchase orders
- **Product** - Service/package catalog
- **Notification** - User notifications
- **Announcement** - System announcements
- **KBCategory/KBArticle** - Knowledge base content
- **Review** - Client reviews
- **AuditLog** - System audit trail
- **FeatureFlag** - Feature toggles
- **CompanySettings** - Branding configuration

All entities include proper indexes for query optimization and cascading deletes where appropriate.
