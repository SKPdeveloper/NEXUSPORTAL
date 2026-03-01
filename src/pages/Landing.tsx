import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import { useReviewStore } from '@/stores/reviewStore'
import {
  TicketCheck,
  FolderOpen,
  LayoutDashboard,
  ArrowRight,
  Zap,
  Shield,
  Clock,
  Users,
  ChevronRight,
  ChevronLeft,
  Star,
  CheckCircle,
  BarChart3,
  Bell,
  FileText,
  MessageSquare,
  TrendingUp,
  Lock,
  Headphones,
} from 'lucide-react'

// Platform features
const features = [
  {
    icon: TicketCheck,
    title: 'Support Tickets',
    description: 'Submit and track support requests. Real-time status updates and direct communication with your team.',
  },
  {
    icon: FolderOpen,
    title: 'Document Hub',
    description: 'Secure document storage and sharing. Version control, permissions, and instant access to all your files.',
  },
  {
    icon: LayoutDashboard,
    title: 'Project Tracking',
    description: 'Monitor project progress with milestone tracking, timelines, and deliverable management.',
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description: 'Data-driven insights into your projects. Track KPIs, view reports, and make informed decisions.',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Stay informed with real-time alerts. Never miss an update on tickets, projects, or documents.',
  },
  {
    icon: MessageSquare,
    title: 'Communication',
    description: 'Direct messaging with your team. Comment on projects, discuss tickets, share feedback.',
  },
]

// Statistics
const stats = [
  { value: '99.9%', label: 'Uptime' },
  { value: '< 2hr', label: 'Avg Response' },
  { value: '500+', label: 'Active Clients' },
  { value: '24/7', label: 'Support' },
]

// Client logos (text placeholders for demo)
const clients = ['TechFlow', 'InnovateLabs', 'DataPrime', 'CloudScale', 'NexGen', 'GlobalSoft']

export function LandingPage() {
  const { getPublishedReviews } = useReviewStore()
  const reviews = getPublishedReviews()
  const [currentTestimonial, setCurrentTestimonial] = useState(0)

  // Auto-switching testimonials
  useEffect(() => {
    if (reviews.length === 0) return
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % reviews.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [reviews.length])

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center py-16 lg:py-24">
            {/* Text */}
            <div className="order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-50 border border-brand-100 rounded-full text-sm text-brand-700 mb-6">
                <Zap className="h-4 w-4" />
                Enterprise-ready client portal
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 leading-tight mb-6">
                Your projects.
                <br />
                <span className="text-brand-600">One portal.</span>
              </h1>

              <p className="text-lg text-neutral-600 mb-8 max-w-lg">
                A centralized platform for managing client relationships. Track projects,
                handle support tickets, share documents — all in one secure place.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register">
                  <Button size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                    Get started free
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="lg">
                    Sign in
                  </Button>
                </Link>
              </div>

              {/* Social proof */}
              <div className="mt-10 pt-8 border-t border-neutral-100">
                <p className="text-sm text-neutral-500 mb-4">Trusted by teams at</p>
                <div className="flex flex-wrap gap-6">
                  {clients.slice(0, 4).map((client) => (
                    <span key={client} className="text-lg font-semibold text-neutral-400">
                      {client}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Image */}
            <div className="order-1 lg:order-2 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-neutral-200">
                <img
                  src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop"
                  alt="Team collaborating on project"
                  className="w-full h-auto"
                />
                {/* Overlay card */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-neutral-100">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-neutral-900">Project milestone completed</p>
                      <p className="text-sm text-neutral-500">Design phase approved • 2 min ago</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating statistics */}
              <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg border border-neutral-100 p-4 hidden lg:block">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-brand-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-brand-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neutral-900">94%</p>
                    <p className="text-sm text-neutral-500">Client satisfaction</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="bg-neutral-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl lg:text-4xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-neutral-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
              Everything you need in one place
            </h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              A comprehensive suite of tools designed to streamline client management
              and enhance collaboration.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-xl p-6 border border-neutral-200 hover:border-brand-200 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="h-12 w-12 bg-brand-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-brand-500 group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="h-6 w-6 text-brand-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-2">{feature.title}</h3>
                <p className="text-neutral-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section with large image */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-6">
                Real-time collaboration
                <br />
                <span className="text-brand-600">without the complexity</span>
              </h2>
              <p className="text-lg text-neutral-600 mb-8">
                Our portal is designed for teams who value clarity. No cluttered interfaces,
                no steep learning curves — just straightforward tools that work.
              </p>

              <ul className="space-y-4">
                {[
                  { icon: Lock, text: 'Bank-grade security with SSO and 2FA' },
                  { icon: Clock, text: 'Real-time updates across all devices' },
                  { icon: Users, text: 'Role-based access control' },
                  { icon: Headphones, text: 'Dedicated support team' },
                ].map((item) => (
                  <li key={item.text} className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-neutral-700">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&h=600&fit=crop"
                alt="Team meeting"
                className="rounded-2xl shadow-xl"
              />
              {/* Accent card */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg border border-neutral-100 p-4 max-w-xs hidden lg:block">
                <div className="flex items-start gap-3">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face"
                    alt="Support agent"
                    className="h-10 w-10 rounded-full"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">Support response</p>
                    <p className="text-xs text-neutral-500 mb-2">Typically replies in under 2 hours</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {reviews.length > 0 && (
        <section className="py-20 bg-neutral-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                Trusted by industry leaders
              </h2>
              <p className="text-neutral-400 text-lg">
                Hear what our clients have to say about working with us
              </p>
            </div>

            <div className="relative max-w-4xl mx-auto">
              {/* Carousel */}
              <div className="bg-neutral-800 rounded-2xl p-8 lg:p-12">
                <div className="flex items-start gap-6">
                  {reviews[currentTestimonial]?.authorAvatar ? (
                    <img
                      src={reviews[currentTestimonial].authorAvatar}
                      alt={reviews[currentTestimonial].authorName}
                      className="h-16 w-16 rounded-full object-cover border-2 border-brand-500 hidden sm:block"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold hidden sm:flex">
                      {reviews[currentTestimonial]?.authorName.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                  <div>
                    <div className="flex gap-1 mb-4">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={cn(
                            'h-5 w-5',
                            i <= (reviews[currentTestimonial]?.rating || 5)
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-neutral-600 text-neutral-600'
                          )}
                        />
                      ))}
                    </div>
                    <blockquote className="text-xl lg:text-2xl text-white mb-6 leading-relaxed">
                      "{reviews[currentTestimonial]?.text}"
                    </blockquote>
                    <div>
                      <p className="font-semibold text-white">{reviews[currentTestimonial]?.authorName}</p>
                      <p className="text-neutral-400">
                        {reviews[currentTestimonial]?.authorRole}, {reviews[currentTestimonial]?.authorCompany}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              {reviews.length > 1 && (
                <div className="flex items-center justify-center gap-4 mt-8">
                  <button
                    onClick={() => setCurrentTestimonial((prev) => (prev - 1 + reviews.length) % reviews.length)}
                    className="h-10 w-10 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5 text-white" />
                  </button>
                  <div className="flex gap-2">
                    {reviews.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentTestimonial(i)}
                        className={cn(
                          'h-2 rounded-full transition-all',
                          i === currentTestimonial ? 'w-8 bg-brand-500' : 'w-2 bg-neutral-600 hover:bg-neutral-500'
                        )}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => setCurrentTestimonial((prev) => (prev + 1) % reviews.length)}
                    className="h-10 w-10 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="h-5 w-5 text-white" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
            Ready to get started?
          </h2>
          <p className="text-lg text-neutral-600 mb-8 max-w-2xl mx-auto">
            Join hundreds of teams who use Veltora to manage their client relationships.
            Set up takes less than 5 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                Create free account
              </Button>
            </Link>
            <Link to="/catalog">
              <Button variant="outline" size="lg">
                View pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
