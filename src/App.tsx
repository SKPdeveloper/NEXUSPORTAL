import { Suspense, lazy } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { useAuthStore } from '@/stores/authStore'
import { ToastContainer, SkeletonCard } from '@/components/ui'
import { DashboardLayout, PublicLayout } from '@/components/layout'
import '@/lib/i18n'

// Lazy loaded pages
const LandingPage = lazy(() =>
  import('@/pages/Landing').then((m) => ({ default: m.LandingPage }))
)
const AboutPage = lazy(() =>
  import('@/pages/About').then((m) => ({ default: m.AboutPage }))
)
const ServicesPage = lazy(() =>
  import('@/pages/Services').then((m) => ({ default: m.ServicesPage }))
)
const ServiceDetailPage = lazy(() =>
  import('@/pages/ServiceDetail').then((m) => ({ default: m.ServiceDetailPage }))
)
const LoginPage = lazy(() =>
  import('@/pages/Login').then((m) => ({ default: m.LoginPage }))
)
const DashboardPage = lazy(() =>
  import('@/pages/Dashboard').then((m) => ({ default: m.DashboardPage }))
)
const TicketsPage = lazy(() =>
  import('@/pages/Tickets').then((m) => ({ default: m.TicketsPage }))
)
const NewTicketPage = lazy(() =>
  import('@/pages/NewTicket').then((m) => ({ default: m.NewTicketPage }))
)
const DocumentsPage = lazy(() =>
  import('@/pages/Documents').then((m) => ({ default: m.DocumentsPage }))
)
const ProjectsPage = lazy(() =>
  import('@/pages/Projects').then((m) => ({ default: m.ProjectsPage }))
)
const TicketDetailPage = lazy(() =>
  import('@/pages/TicketDetail').then((m) => ({ default: m.TicketDetailPage }))
)
const ProfilePage = lazy(() =>
  import('@/pages/Profile').then((m) => ({ default: m.ProfilePage }))
)
const ClientsPage = lazy(() =>
  import('@/pages/Clients').then((m) => ({ default: m.ClientsPage }))
)
const ClientDetailPage = lazy(() =>
  import('@/pages/ClientDetail').then((m) => ({ default: m.ClientDetailPage }))
)
const AnalyticsPage = lazy(() =>
  import('@/pages/Analytics').then((m) => ({ default: m.AnalyticsPage }))
)
const AccessRequestsPage = lazy(() =>
  import('@/pages/AccessRequests').then((m) => ({ default: m.AccessRequestsPage }))
)
const ReviewsPage = lazy(() =>
  import('@/pages/Reviews').then((m) => ({ default: m.ReviewsPage }))
)
const AdminPage = lazy(() =>
  import('@/pages/Admin').then((m) => ({ default: m.AdminPage }))
)
const AdminUsersPage = lazy(() =>
  import('@/pages/AdminUsers').then((m) => ({ default: m.AdminUsersPage }))
)
const AdminAuditPage = lazy(() =>
  import('@/pages/AdminAudit').then((m) => ({ default: m.AdminAuditPage }))
)
const AdminBrandingPage = lazy(() =>
  import('@/pages/AdminBranding').then((m) => ({ default: m.AdminBrandingPage }))
)
const KnowledgeBasePage = lazy(() =>
  import('@/pages/KnowledgeBase').then((m) => ({ default: m.KnowledgeBasePage }))
)
const KnowledgeBaseArticlePage = lazy(() =>
  import('@/pages/KnowledgeBaseArticle').then((m) => ({ default: m.KnowledgeBaseArticlePage }))
)
const ForgotPasswordPage = lazy(() =>
  import('@/pages/ForgotPassword').then((m) => ({ default: m.ForgotPasswordPage }))
)
const RequestAccessPage = lazy(() =>
  import('@/pages/RequestAccess').then((m) => ({ default: m.RequestAccessPage }))
)
const AnnouncementsPage = lazy(() =>
  import('@/pages/Announcements').then((m) => ({ default: m.AnnouncementsPage }))
)
const ProjectDetailPage = lazy(() =>
  import('@/pages/ProjectDetail').then((m) => ({ default: m.ProjectDetailPage }))
)
const DocumentDetailPage = lazy(() =>
  import('@/pages/DocumentDetail').then((m) => ({ default: m.DocumentDetailPage }))
)
const SettingsPage = lazy(() =>
  import('@/pages/Settings').then((m) => ({ default: m.SettingsPage }))
)
const CatalogPage = lazy(() =>
  import('@/pages/Catalog').then((m) => ({ default: m.CatalogPage }))
)
const OrdersPage = lazy(() =>
  import('@/pages/Orders').then((m) => ({ default: m.OrdersPage }))
)
const HelpPage = lazy(() =>
  import('@/pages/Help').then((m) => ({ default: m.HelpPage }))
)
const WalletPage = lazy(() =>
  import('@/pages/Wallet').then((m) => ({ default: m.WalletPage }))
)
const ContactPage = lazy(() =>
  import('@/pages/Contact').then((m) => ({ default: m.ContactPage }))
)

// Onboarding pages
const OnboardingPasswordPage = lazy(() =>
  import('@/pages/onboarding').then((m) => ({ default: m.OnboardingPasswordPage }))
)
const OnboardingTourPage = lazy(() =>
  import('@/pages/onboarding').then((m) => ({ default: m.OnboardingTourPage }))
)
const OnboardingProfilePage = lazy(() =>
  import('@/pages/onboarding').then((m) => ({ default: m.OnboardingProfilePage }))
)
const OnboardingMFAPage = lazy(() =>
  import('@/pages/onboarding').then((m) => ({ default: m.OnboardingMFAPage }))
)
const OnboardingSetupChecklistPage = lazy(() =>
  import('@/pages/onboarding').then((m) => ({ default: m.OnboardingSetupChecklistPage }))
)

// Loading fallback
function PageLoader() {
  return (
    <div className="p-8 space-y-6">
      <SkeletonCard />
      <SkeletonCard />
    </div>
  )
}

// Protected route wrapper
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return <PageLoader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

// Guest route wrapper (redirect if logged in)
function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return <PageLoader />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

// Catalog route - different layout for guests vs authenticated users
function CatalogRoute() {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return <PageLoader />
  }

  // Authenticated user - DashboardLayout
  if (isAuthenticated) {
    return (
      <DashboardLayout>
        <CatalogPage />
      </DashboardLayout>
    )
  }

  // Guest - PublicLayout
  return (
    <PublicLayout>
      <CatalogPage />
    </PublicLayout>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:serviceId" element={<ServiceDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* Catalog - different layout for guests vs authenticated */}
            <Route path="/catalog" element={<CatalogRoute />} />

            {/* Guest-only routes */}
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ForgotPasswordPage />} />
              <Route path="/register" element={<RequestAccessPage />} />
              <Route path="/request-access" element={<Navigate to="/register" replace />} />
            </Route>

            {/* Onboarding routes (accessible with invite token) */}
            <Route path="/onboarding/password" element={<OnboardingPasswordPage />} />
            <Route path="/onboarding/tour" element={<OnboardingTourPage />} />
            <Route path="/onboarding/profile" element={<OnboardingProfilePage />} />
            <Route path="/onboarding/mfa" element={<OnboardingMFAPage />} />
            <Route path="/onboarding/setup-checklist" element={<OnboardingSetupChecklistPage />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/tickets" element={<TicketsPage />} />
                <Route path="/tickets/new" element={<NewTicketPage />} />
                <Route path="/tickets/:id" element={<TicketDetailPage />} />
                <Route path="/documents" element={<DocumentsPage />} />
                <Route path="/documents/:id" element={<DocumentDetailPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:id" element={<ProjectDetailPage />} />
                <Route path="/kb" element={<KnowledgeBasePage />} />
                <Route path="/kb/:articleId" element={<KnowledgeBaseArticlePage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/wallet" element={<WalletPage />} />

                {/* Manager routes */}
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/clients/:id" element={<ClientDetailPage />} />
                <Route path="/access-requests" element={<AccessRequestsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />

                {/* Admin routes */}
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/audit" element={<AdminAuditPage />} />
                <Route path="/admin/branding" element={<AdminBrandingPage />} />
              </Route>
            </Route>

            {/* 404 */}
            <Route
              path="*"
              element={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-4xl font-bold text-neutral-900 mb-4">
                      404
                    </h1>
                    <p className="text-neutral-500 mb-8">Page not found</p>
                    <a
                      href="/dashboard"
                      className="text-brand-600 hover:text-brand-700"
                    >
                      Go to dashboard
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </Suspense>

        <ToastContainer />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
