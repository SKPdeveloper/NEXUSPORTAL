import { useParams, Link, Navigate } from 'react-router-dom'
import { Button, Badge } from '@/components/ui'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Clock,
  DollarSign,
  Users,
  FileText,
  MessageSquare,
  Zap,
  Star,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { packageServices, standaloneServices } from './Services'

// Combine all services for search
const allServices = [...packageServices, ...standaloneServices]

// FAQ for each service type
const serviceFaqs: Record<string, Array<{ question: string; answer: string }>> = {
  'web-development': [
    { question: 'What technologies do you use?', answer: 'We primarily work with React, Next.js, and Vue.js for frontends, and Node.js, Python, or Go for backends. Database choice depends on your needs — PostgreSQL for relational data, MongoDB for documents, Redis for caching.' },
    { question: 'Do you provide hosting?', answer: 'We can deploy to your existing infrastructure or help you set up AWS/GCP. We recommend managed services to minimize operations overhead.' },
    { question: 'What about ongoing maintenance?', answer: 'All projects include 30 days of post-launch support. After that, we offer monthly maintenance retainers starting at $1,500/month.' },
    { question: 'How do you handle scope changes?', answer: 'We use an agile approach with weekly sprints. Changes are welcome — we just document them and adjust the timeline/budget accordingly.' },
  ],
  'mobile-development': [
    { question: 'Why React Native instead of native?', answer: 'React Native gives you 90% of the native experience at 50% of the cost. For most apps, this is the right tradeoff. We\'ll recommend native if your app truly needs it.' },
    { question: 'Do you handle App Store submission?', answer: 'Yes, we handle the entire submission process for both App Store and Play Store, including screenshots, descriptions, and dealing with review feedback.' },
    { question: 'What about push notifications?', answer: 'Push notifications are included. We typically use Firebase Cloud Messaging which works for both iOS and Android.' },
    { question: 'Can you integrate with our existing backend?', answer: 'Absolutely. We can work with any REST or GraphQL API. If you don\'t have a backend, we can build one.' },
  ],
  'ui-ux-design': [
    { question: 'What do you deliver?', answer: 'You get Figma files with all screens, a component library, interactive prototypes, and detailed documentation for developers.' },
    { question: 'Do you do user research?', answer: 'Yes, research is part of our process. We conduct user interviews, analyze competitors, and test designs with real users before finalizing.' },
    { question: 'Can you work with our existing brand?', answer: 'Of course. We\'ll work within your brand guidelines. If you don\'t have guidelines, we can help create them.' },
    { question: 'What if we don\'t like the designs?', answer: 'We include multiple revision rounds. We also show work-in-progress regularly so there are no surprises at the end.' },
  ],
  'custom-software': [
    { question: 'What kind of software do you build?', answer: 'Internal tools, automation systems, data pipelines, integrations between existing systems, admin dashboards — anything that doesn\'t fit an off-the-shelf solution.' },
    { question: 'How do you handle data migration?', answer: 'We create a migration plan, run test migrations, and validate data integrity at each step. We can migrate from spreadsheets, legacy databases, or other systems.' },
    { question: 'Do you integrate with third-party services?', answer: 'Yes, we\'ve integrated with hundreds of APIs — payment processors, CRMs, ERPs, shipping providers, etc.' },
    { question: 'What about security?', answer: 'Security is built-in, not bolted on. We follow OWASP guidelines, implement proper authentication, encrypt data, and can meet compliance requirements like SOC2.' },
  ],
  'technical-consulting': [
    { question: 'How does consulting work?', answer: 'You can book hourly sessions or fixed-scope engagements. We typically start with a discovery call to understand your needs.' },
    { question: 'What topics do you cover?', answer: 'Architecture design, technology selection, code reviews, team training, process optimization, hiring support, and technical due diligence.' },
    { question: 'Can you help with hiring?', answer: 'Yes, we can help define roles, review candidates, conduct technical interviews, and onboard new team members.' },
    { question: 'Do you work on-site?', answer: 'We primarily work remotely but can arrange on-site visits for team workshops or intensive sessions.' },
  ],
  'code-review': [
    { question: 'What languages do you review?', answer: 'JavaScript/TypeScript, Python, Go, and Rust. We focus on web and backend applications.' },
    { question: 'How long does a review take?', answer: 'Typically 1-2 weeks depending on codebase size. We can expedite for urgent situations.' },
    { question: 'What do we get?', answer: 'A detailed report with prioritized issues, security vulnerabilities, performance recommendations, and refactoring suggestions.' },
    { question: 'Can you help fix the issues?', answer: 'Yes, we can either guide your team or implement fixes ourselves as a separate engagement.' },
  ],
  'seo-optimization': [
    { question: 'How long until we see results?', answer: 'Technical fixes show immediate impact on site speed. Search ranking improvements typically take 2-4 months as Google re-indexes your site.' },
    { question: 'Do you do content SEO?', answer: 'We focus on technical SEO. For content strategy, we partner with specialized content agencies.' },
    { question: 'What about local SEO?', answer: 'Yes, we can optimize for local search including Google Business Profile setup and local schema markup.' },
    { question: 'Do you guarantee rankings?', answer: 'No one can guarantee specific rankings. We guarantee proper technical implementation and measurable improvements in Core Web Vitals.' },
  ],
  'devops-setup': [
    { question: 'What cloud providers do you work with?', answer: 'AWS and GCP primarily. We can also work with Azure, DigitalOcean, or self-hosted infrastructure.' },
    { question: 'Do you use containers?', answer: 'Yes, Docker for containerization and Kubernetes for orchestration when needed. For simpler apps, serverless options like Vercel or Railway.' },
    { question: 'What about monitoring?', answer: 'We set up monitoring with tools like Datadog, Grafana, or CloudWatch depending on your needs and budget.' },
    { question: 'Can you maintain our infrastructure?', answer: 'Yes, we offer monthly retainers for ongoing infrastructure management and on-call support.' },
  ],
  'digital-marketing': [
    { question: 'What platforms do you work with?', answer: 'Google Ads, Facebook/Instagram Ads, LinkedIn Ads, and programmatic platforms. We choose based on your target audience.' },
    { question: 'Do you create content?', answer: 'We can create ad copy and basic graphics. For extensive content needs, we partner with creative agencies.' },
    { question: 'How do you report?', answer: 'Monthly reports with key metrics, spend breakdown, and recommendations. We also provide dashboard access for real-time data.' },
    { question: 'What\'s the minimum commitment?', answer: 'We recommend at least 3 months to see meaningful results, but contracts are month-to-month.' },
  ],
  'support-maintenance': [
    { question: 'What\'s included in the monthly retainer?', answer: 'Bug fixes, security updates, monitoring, and a set number of hours for small feature requests. We define specifics based on your application size.' },
    { question: 'What\'s the response time?', answer: 'Critical issues: same business day. Normal issues: 1-2 business days. We offer 24/7 support at a premium.' },
    { question: 'Can you support apps you didn\'t build?', answer: 'Yes, we just need time to onboard onto your codebase first. Typically 1-2 weeks for a thorough review.' },
    { question: 'What about major updates?', answer: 'Large features are scoped separately. The retainer covers maintenance and small enhancements only.' },
  ],
  'bug-fixing': [
    { question: 'How fast can you respond?', answer: 'For emergencies, we aim to start within 2 hours during business hours. After-hours response is available at premium rates.' },
    { question: 'What technologies do you support?', answer: 'React, Node.js, Python, and related stacks. If it\'s outside our expertise, we\'ll tell you upfront.' },
    { question: 'Do you need access to production?', answer: 'Usually yes, or at least logs and a staging environment that reproduces the issue.' },
    { question: 'What if you can\'t fix it?', answer: 'You only pay for time spent. If we determine we\'re not the right fit, we\'ll point you in the right direction.' },
  ],
  'mvp-development': [
    { question: 'How long does an MVP take?', answer: 'Typically 6-10 weeks depending on complexity. We focus on core features only to get you to market fast.' },
    { question: 'What if I need to scale later?', answer: 'We build MVPs with scaling in mind. The architecture is clean enough to extend, even if another team takes over.' },
    { question: 'Do you help with product strategy?', answer: 'We can advise on feature prioritization and user feedback loops, but we\'re not a product strategy firm. Focus on what to build, and we\'ll figure out how.' },
    { question: 'What about equity deals?', answer: 'We prefer standard payment terms. We occasionally consider equity for exceptional opportunities, but it\'s rare.' },
  ],
}

export function ServiceDetailPage() {
  const { serviceId } = useParams<{ serviceId: string }>()

  const service = allServices.find(s => s.id === serviceId)

  if (!service) {
    return <Navigate to="/services" replace />
  }

  const isPackageService = packageServices.some(s => s.id === serviceId)
  const faqs = serviceFaqs[serviceId || ''] || []

  // Type package service
  const packageService = isPackageService
    ? service as typeof packageServices[0]
    : null

  // Type standalone service
  const standaloneService = !isPackageService
    ? service as typeof standaloneServices[0]
    : null

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-neutral-500 hover:text-neutral-700 mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to services
          </Link>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant={isPackageService ? "default" : "neutral"} className="mb-4">
                {isPackageService ? 'Development Package' : 'Standalone Service'}
              </Badge>

              <div className={cn(
                "h-16 w-16 rounded-xl bg-gradient-to-br flex items-center justify-center mb-6 shadow-lg",
                service.gradient
              )}>
                <service.icon className="h-8 w-8 text-white" />
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold text-neutral-900 leading-tight mb-6">
                {service.title}
              </h1>

              <p className="text-xl text-neutral-600 leading-relaxed mb-8">
                {service.description}
              </p>

              {/* Pricing info */}
              <div className="flex flex-wrap gap-4 mb-8">
                {packageService && (
                  <>
                    <div className="bg-neutral-50 rounded-lg px-5 py-3 border border-neutral-200">
                      <div className="flex items-center gap-2 text-neutral-500 text-sm mb-1">
                        <DollarSign className="h-4 w-4" />
                        Starting at
                      </div>
                      <p className="text-2xl font-bold text-neutral-900">{packageService.startingPrice}</p>
                    </div>
                    <div className="bg-neutral-50 rounded-lg px-5 py-3 border border-neutral-200">
                      <div className="flex items-center gap-2 text-neutral-500 text-sm mb-1">
                        <Clock className="h-4 w-4" />
                        Timeline
                      </div>
                      <p className="text-2xl font-bold text-neutral-900">{packageService.timeline}</p>
                    </div>
                  </>
                )}
                {standaloneService && (
                  <div className="bg-neutral-50 rounded-lg px-5 py-3 border border-neutral-200">
                    <div className="flex items-center gap-2 text-neutral-500 text-sm mb-1">
                      <DollarSign className="h-4 w-4" />
                      Pricing
                    </div>
                    <p className="text-xl font-bold text-neutral-900">{standaloneService.pricing}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/catalog">
                  <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    View pricing
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline">
                    Sign in
                  </Button>
                </Link>
              </div>
            </div>

            {/* Image */}
            <div className="relative">
              <div className={cn(
                "absolute inset-0 bg-gradient-to-br rounded-2xl blur-2xl opacity-20",
                service.gradient
              )} />
              <img
                src={service.image}
                alt={service.title}
                className="relative rounded-2xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* What's included */}
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-6">What's included</h2>
              <div className="space-y-4">
                {service.features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-4 border border-neutral-200">
                    <div className="h-6 w-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-neutral-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Deliverables (for package services) or Benefits (for standalone) */}
            <div>
              {packageService?.deliverables ? (
                <>
                  <h2 className="text-2xl font-bold text-neutral-900 mb-6">Deliverables</h2>
                  <div className="space-y-4">
                    {packageService.deliverables.map((item, index) => (
                      <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-4 border border-neutral-200">
                        <div className="h-6 w-6 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <FileText className="h-4 w-4 text-brand-600" />
                        </div>
                        <span className="text-neutral-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-neutral-900 mb-6">Why choose us</h2>
                  <div className="space-y-4">
                    {[
                      { icon: Zap, text: 'Fast turnaround — we respect your time' },
                      { icon: Users, text: 'Direct access to senior experts' },
                      { icon: MessageSquare, text: 'Clear communication, no surprises' },
                      { icon: Star, text: 'Satisfaction guaranteed or your money back' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-4 border border-neutral-200">
                        <div className="h-6 w-6 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <item.icon className="h-4 w-4 text-brand-600" />
                        </div>
                        <span className="text-neutral-700">{item.text}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Technologies (for package services) */}
      {packageService?.technologies && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-neutral-900 mb-6 text-center">Technologies we use</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {packageService.technologies.map((tech) => (
                <Badge key={tech} variant="neutral" className="text-base px-4 py-2">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Case Study (for package services) */}
      {packageService?.caseStudy && (
        <section className="py-16 bg-neutral-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-neutral-400 text-sm uppercase tracking-wider mb-4">Case Study</p>
            <h2 className="text-3xl font-bold text-white mb-4">{packageService.caseStudy.client}</h2>
            <p className="text-xl text-brand-400 font-medium">{packageService.caseStudy.result}</p>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="py-16 bg-neutral-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-neutral-900 mb-8 text-center">
              Frequently asked questions
            </h2>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <details key={index} className="group bg-white rounded-lg border border-neutral-200">
                  <summary className="flex items-center justify-between cursor-pointer p-5 text-neutral-900 font-medium list-none">
                    {faq.question}
                    <span className="ml-4 flex-shrink-0 text-neutral-400 group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <div className="px-5 pb-5 text-neutral-600">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-neutral-900 mb-4">
            Ready to get started?
          </h2>
          <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
            Tell us about your project. We'll respond within 24 hours with our thoughts on scope, timeline, and pricing.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/catalog">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View pricing
              </Button>
            </Link>
            <Link to="/services">
              <Button size="lg" variant="outline">
                View all services
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
