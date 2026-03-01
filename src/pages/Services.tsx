import { Link } from 'react-router-dom'
import { Button, Badge } from '@/components/ui'
import {
  Globe,
  Smartphone,
  Palette,
  Code2,
  MessageSquare,
  ArrowRight,
  Check,
  Layers,
  Zap,
  Shield,
  Clock,
  Users,
  TrendingUp,
  Settings,
  Headphones,
  Search,
  FileCode,
  RefreshCw,
  Megaphone,
  BarChart3,
  Bug,
  Server,
  Rocket,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Package services (full-cycle development)
export const packageServices = [
  {
    id: 'web-development',
    icon: Globe,
    title: 'Web Development',
    shortDescription: 'Fast, scalable web applications built with modern technologies.',
    description: 'We build web applications that load fast, scale effortlessly, and look great on every device. From marketing websites to complex SaaS platforms — we handle the full stack.',
    features: [
      'React, Next.js, Vue.js frontends',
      'Node.js, Python, Go backends',
      'PostgreSQL, MongoDB databases',
      'AWS, GCP cloud deployment',
      'CI/CD pipelines',
      'Performance optimization',
    ],
    deliverables: [
      'Production-ready web application',
      'Source code with documentation',
      'Deployment to your infrastructure',
      '30 days of post-launch support',
      'Training for your team',
    ],
    technologies: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS'],
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop',
    gradient: 'from-blue-500 to-cyan-500',
    startingPrice: '$15,000',
    timeline: '8-16 weeks',
    caseStudy: {
      client: 'TechFlow Inc',
      result: '3x faster page loads, 40% increase in conversions',
    },
  },
  {
    id: 'mobile-development',
    icon: Smartphone,
    title: 'Mobile Development',
    shortDescription: 'Native-quality apps for iOS and Android from a single codebase.',
    description: 'Cross-platform mobile apps that feel native. We use React Native to deliver iOS and Android apps simultaneously, cutting development time without compromising quality.',
    features: [
      'React Native development',
      'iOS & Android from one codebase',
      'Offline-first architecture',
      'Push notifications',
      'App Store optimization',
      'Ongoing maintenance',
    ],
    deliverables: [
      'iOS and Android applications',
      'App Store & Play Store submission',
      'Backend API (if needed)',
      'Analytics integration',
      '30 days of post-launch support',
    ],
    technologies: ['React Native', 'TypeScript', 'Expo', 'Firebase', 'REST API'],
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=500&fit=crop',
    gradient: 'from-purple-500 to-pink-500',
    startingPrice: '$20,000',
    timeline: '10-20 weeks',
    caseStudy: {
      client: 'DataPrime',
      result: '4.8★ App Store rating, 50K+ downloads',
    },
  },
  {
    id: 'ui-ux-design',
    icon: Palette,
    title: 'UI/UX Design',
    shortDescription: 'Interfaces that users love and businesses profit from.',
    description: "Design is not decoration — it's problem-solving. We create interfaces that are intuitive, accessible, and aligned with your business goals. Every pixel has a purpose.",
    features: [
      'User research & interviews',
      'Wireframes & prototypes',
      'Design systems',
      'Figma deliverables',
      'Usability testing',
      'Accessibility compliance',
    ],
    deliverables: [
      'Complete design system',
      'High-fidelity mockups',
      'Interactive prototypes',
      'Design documentation',
      'Developer handoff files',
    ],
    technologies: ['Figma', 'Principle', 'Maze', 'Hotjar', 'Adobe CC'],
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=500&fit=crop',
    gradient: 'from-amber-500 to-orange-500',
    startingPrice: '$8,000',
    timeline: '4-8 weeks',
    caseStudy: {
      client: 'GlobalSoft',
      result: '60% reduction in support tickets after redesign',
    },
  },
  {
    id: 'custom-software',
    icon: Code2,
    title: 'Custom Software',
    shortDescription: 'Bespoke solutions for problems off-the-shelf software can\'t solve.',
    description: "When existing tools don't fit, we build what you need. Internal tools, automation systems, data pipelines — tailored exactly to your workflow.",
    features: [
      'Requirements analysis',
      'Architecture design',
      'Full-stack development',
      'Third-party integrations',
      'Data migration',
      'Training & documentation',
    ],
    deliverables: [
      'Custom software solution',
      'API integrations',
      'Admin dashboard',
      'Technical documentation',
      'Ongoing support options',
    ],
    technologies: ['Python', 'Go', 'Node.js', 'PostgreSQL', 'Redis', 'Docker'],
    image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=500&fit=crop',
    gradient: 'from-green-500 to-emerald-500',
    startingPrice: '$25,000',
    timeline: '12-24 weeks',
    caseStudy: {
      client: 'CloudScale',
      result: 'Automated 80% of manual reporting tasks',
    },
  },
]

// Standalone services (one-time)
export const standaloneServices = [
  {
    id: 'technical-consulting',
    icon: MessageSquare,
    title: 'Technical Consulting',
    shortDescription: 'Expert guidance on architecture, technology, and process.',
    description: 'Get expert advice without committing to a full project. We offer consulting services — code reviews, architecture assessments, technology selection, and team mentoring.',
    features: [
      'Technical audits',
      'Architecture reviews',
      'Technology roadmaps',
      'Team training',
      'Process optimization',
      'Hiring support',
    ],
    pricing: 'From $200/hour or fixed-scope projects',
    gradient: 'from-indigo-500 to-violet-500',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=500&fit=crop',
  },
  {
    id: 'code-review',
    icon: FileCode,
    title: 'Code Review & Audit',
    shortDescription: 'Independent assessment of your codebase quality and security.',
    description: 'We analyze your existing code for bugs, security vulnerabilities, performance issues, and maintainability. You get a detailed report with prioritized recommendations.',
    features: [
      'Security vulnerability scan',
      'Performance bottlenecks',
      'Code quality assessment',
      'Architecture evaluation',
      'Dependency analysis',
      'Actionable recommendations',
    ],
    pricing: 'From $2,000 per project',
    gradient: 'from-red-500 to-rose-500',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=500&fit=crop',
  },
  {
    id: 'seo-optimization',
    icon: Search,
    title: 'SEO & Performance',
    shortDescription: 'Technical optimization to improve search rankings and speed.',
    description: 'We audit your website for technical SEO issues, implement fixes, and optimize performance. Better Core Web Vitals, faster load times, higher search rankings.',
    features: [
      'Technical SEO audit',
      'Core Web Vitals optimization',
      'Schema markup implementation',
      'Site speed optimization',
      'Mobile optimization',
      'Analytics setup',
    ],
    pricing: 'From $3,000 per project',
    gradient: 'from-teal-500 to-cyan-500',
    image: 'https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=800&h=500&fit=crop',
  },
  {
    id: 'devops-setup',
    icon: Server,
    title: 'DevOps & Infrastructure',
    shortDescription: 'Set up CI/CD pipelines, cloud infrastructure, and monitoring.',
    description: 'We configure your deployment pipeline, cloud infrastructure, and monitoring. Stop doing manual deployments and start shipping with confidence.',
    features: [
      'CI/CD pipeline setup',
      'Cloud infrastructure (AWS/GCP)',
      'Docker & Kubernetes',
      'Monitoring & alerting',
      'Security hardening',
      'Documentation',
    ],
    pricing: 'From $5,000 per project',
    gradient: 'from-slate-500 to-zinc-600',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=500&fit=crop',
  },
  {
    id: 'digital-marketing',
    icon: Megaphone,
    title: 'Digital Marketing',
    shortDescription: 'Strategic promotion to reach your target audience.',
    description: 'We help you reach the right audience through targeted digital marketing campaigns. PPC, content marketing, social media strategy, and conversion optimization.',
    features: [
      'Marketing strategy',
      'PPC campaign management',
      'Content marketing',
      'Social media strategy',
      'Email marketing',
      'Analytics & reporting',
    ],
    pricing: 'From $2,000/month',
    gradient: 'from-pink-500 to-fuchsia-500',
    image: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=800&h=500&fit=crop',
  },
  {
    id: 'support-maintenance',
    icon: Headphones,
    title: 'Support & Maintenance',
    shortDescription: 'Keep your application running smoothly with ongoing support.',
    description: "Don't let your application stagnate. We provide ongoing maintenance, bug fixes, security updates, and small enhancements to keep everything running smoothly.",
    features: [
      'Bug fixes & patches',
      'Security updates',
      'Performance monitoring',
      'Small feature requests',
      'Uptime monitoring',
      'Priority support',
    ],
    pricing: 'From $1,500/month',
    gradient: 'from-orange-500 to-amber-500',
    image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=500&fit=crop',
  },
  {
    id: 'bug-fixing',
    icon: Bug,
    title: 'Emergency Bug Fixing',
    shortDescription: 'Urgent fixes for critical production issues.',
    description: 'Production down? Critical bug in your app? We offer emergency support to diagnose and fix urgent issues quickly. Available for React, Node.js, and Python projects.',
    features: [
      'Same-day response',
      'Root cause analysis',
      'Quick fix implementation',
      'Post-mortem report',
      'Prevention recommendations',
      'Flexible scheduling',
    ],
    pricing: 'From $300/hour (emergency rate)',
    gradient: 'from-red-600 to-orange-500',
    image: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&h=500&fit=crop',
  },
  {
    id: 'mvp-development',
    icon: Rocket,
    title: 'MVP Development',
    shortDescription: 'Launch your idea fast with a focused minimum viable product.',
    description: 'Got an idea? We help startups build MVPs quickly. Focus on core features, get to market fast, learn from real users. Perfect for validating your business idea.',
    features: [
      'Rapid prototyping',
      'Core feature focus',
      'Lean development',
      'Quick iterations',
      'User feedback loops',
      'Scalable foundation',
    ],
    pricing: 'From $10,000',
    gradient: 'from-violet-500 to-purple-600',
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=500&fit=crop',
  },
]

// Pricing packages (client segmentation by budget)
const pricingPackages = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Perfect for startups and small businesses launching their first digital product.',
    price: '$5,000',
    period: 'starting price',
    features: [
      'Single platform (web OR mobile)',
      'Up to 5 core features',
      'Basic UI design',
      'Standard integrations',
      '2 revision rounds',
      '14 days post-launch support',
      'Email support',
    ],
    notIncluded: [
      'Custom design system',
      'Advanced analytics',
      'Priority support',
    ],
    cta: 'Get Started',
    popular: false,
    gradient: 'from-neutral-600 to-neutral-700',
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'For growing companies that need a polished product with room to scale.',
    price: '$15,000',
    period: 'starting price',
    features: [
      'Web + Mobile platforms',
      'Up to 15 features',
      'Custom UI/UX design',
      'Advanced integrations',
      'Admin dashboard',
      'Analytics & reporting',
      'Unlimited revisions',
      '30 days post-launch support',
      'Slack channel support',
    ],
    notIncluded: [
      '24/7 support',
      'Dedicated team',
    ],
    cta: 'Go Professional',
    popular: true,
    gradient: 'from-brand-500 to-brand-600',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For organizations requiring maximum flexibility, security, and dedicated resources.',
    price: 'Custom',
    period: 'contact for quote',
    features: [
      'Unlimited platforms',
      'Unlimited features',
      'Full design system',
      'Enterprise integrations',
      'Multi-tenant architecture',
      'Advanced security (SOC2, GDPR)',
      'Dedicated project team',
      '90 days post-launch support',
      '24/7 priority support',
      'SLA guarantees',
      'On-site workshops',
    ],
    notIncluded: [],
    cta: 'Contact Sales',
    popular: false,
    gradient: 'from-violet-600 to-purple-700',
  },
]

// Why us
const whyUs = [
  {
    icon: Zap,
    title: 'Fast Delivery',
    description: 'We ship every week. You see progress constantly, not just at the end.',
  },
  {
    icon: Shield,
    title: 'Quality Code',
    description: 'Clean, tested, documented. Code that your next team can actually maintain.',
  },
  {
    icon: Users,
    title: 'Direct Access',
    description: 'Talk to the people building your product. No account managers in between.',
  },
  {
    icon: Clock,
    title: 'Predictable Pricing',
    description: 'Fixed-scope projects or monthly retainers. No surprise invoices.',
  },
]

// Process
const process = [
  { step: '01', title: 'Discovery', description: 'We learn your business, users, and goals. No jumping into code.' },
  { step: '02', title: 'Proposal', description: 'Clear scope, timeline, and budget. You know exactly what you\'re getting.' },
  { step: '03', title: 'Build', description: 'Weekly sprints with demos. You see progress and can adjust course.' },
  { step: '04', title: 'Launch', description: 'We deploy, monitor, and support. The relationship doesn\'t end at launch.' },
]

export function ServicesPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-brand-600 text-sm font-medium bg-brand-50 px-4 py-2 rounded-full mb-6 border border-brand-100">
              <Layers className="h-4 w-4" />
              What We Do
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold text-neutral-900 leading-tight mb-6">
              We build software that works.
            </h1>
            <p className="text-xl text-neutral-600 leading-relaxed mb-8">
              From full-cycle development projects to one-time consulting —
              we help companies build digital products that their users actually enjoy.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#pricing">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  View packages
                </Button>
              </a>
              <a href="#standalone-services">
                <Button size="lg" variant="outline">
                  One-time services
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Packages */}
      <section id="pricing" className="py-20 bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="default" className="mb-4 bg-white/10 text-white border-white/20">Pricing</Badge>
            <h2 className="text-3xl font-bold text-white mb-4">Choose Your Package</h2>
            <p className="text-neutral-400 max-w-2xl mx-auto">
              Transparent pricing for every budget. Pick a package that fits your needs,
              or contact us for a custom solution.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {pricingPackages.map((pkg) => (
              <div
                key={pkg.id}
                className={cn(
                  "relative bg-white/5 backdrop-blur-sm rounded-2xl p-8 border transition-all duration-300",
                  pkg.popular
                    ? "border-brand-500 shadow-lg shadow-brand-500/20 scale-105 lg:scale-110"
                    : "border-white/10 hover:border-white/20"
                )}
              >
                {pkg.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-brand-500 text-white border-0">Most Popular</Badge>
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-xl font-bold text-white mb-2">{pkg.name}</h3>
                  <p className="text-neutral-400 text-sm mb-6">{pkg.description}</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-white">{pkg.price}</span>
                    {pkg.period !== 'contact for quote' && (
                      <span className="text-neutral-500 text-sm">/ {pkg.period}</span>
                    )}
                  </div>
                  {pkg.period === 'contact for quote' && (
                    <span className="text-neutral-500 text-sm">{pkg.period}</span>
                  )}
                </div>

                <div className="space-y-3 mb-8">
                  {pkg.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-neutral-300 text-sm">{feature}</span>
                    </div>
                  ))}
                  {pkg.notIncluded.map((feature) => (
                    <div key={feature} className="flex items-start gap-3 opacity-50">
                      <span className="h-5 w-5 flex items-center justify-center text-neutral-600">—</span>
                      <span className="text-neutral-500 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <Link to="/catalog" className="block">
                  <Button
                    className={cn(
                      "w-full",
                      pkg.popular ? "" : "bg-white/10 hover:bg-white/20 text-white border-0"
                    )}
                    variant={pkg.popular ? "primary" : "outline"}
                  >
                    {pkg.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          <p className="text-center text-neutral-500 text-sm mt-8">
            All packages include source code ownership, documentation, and deployment assistance.
            <br />
            Need something specific? <Link to="/catalog" className="text-brand-400 hover:text-brand-300">View all options</Link> in our catalog.
          </p>
        </div>
      </section>

      {/* Package Services */}
      <section className="py-20 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="default" className="mb-4">Full-Cycle Development</Badge>
            <h2 className="text-3xl font-bold text-neutral-900 mb-4">Development Packages</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              End-to-end development services for teams who need a complete solution.
              From design to deployment and beyond.
            </p>
          </div>

          <div className="space-y-24">
            {packageServices.map((service, index) => (
              <div
                key={service.id}
                id={service.id}
                className={cn(
                  "grid lg:grid-cols-2 gap-12 items-center",
                  index % 2 === 1 && "lg:grid-flow-dense"
                )}
              >
                {/* Text */}
                <div className={index % 2 === 1 ? "lg:col-start-2" : ""}>
                  <div className={cn(
                    "h-14 w-14 rounded-xl bg-gradient-to-br flex items-center justify-center mb-6 shadow-lg",
                    service.gradient
                  )}>
                    <service.icon className="h-7 w-7 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-neutral-900 mb-4">{service.title}</h2>
                  <p className="text-lg text-neutral-600 leading-relaxed mb-6">
                    {service.description}
                  </p>

                  {/* Features */}
                  <div className="grid sm:grid-cols-2 gap-3 mb-8">
                    {service.features.map((feature) => (
                      <div key={feature} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-neutral-700 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Pricing & Timeline */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    <div className="bg-white rounded-lg px-4 py-2 border border-neutral-200">
                      <p className="text-xs text-neutral-500">Starting at</p>
                      <p className="font-bold text-neutral-900">{service.startingPrice}</p>
                    </div>
                    <div className="bg-white rounded-lg px-4 py-2 border border-neutral-200">
                      <p className="text-xs text-neutral-500">Timeline</p>
                      <p className="font-bold text-neutral-900">{service.timeline}</p>
                    </div>
                  </div>

                  {/* Case Study */}
                  <div className="bg-white rounded-xl p-4 border border-neutral-200 mb-6">
                    <p className="text-sm text-neutral-500 mb-1">Case Study: {service.caseStudy.client}</p>
                    <p className="font-medium text-neutral-900">{service.caseStudy.result}</p>
                  </div>

                  <Link to={`/services/${service.id}`}>
                    <Button rightIcon={<ArrowRight className="h-4 w-4" />}>
                      Learn more
                    </Button>
                  </Link>
                </div>

                {/* Image */}
                <div className={index % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : ""}>
                  <div className="relative">
                    <div className={cn(
                      "absolute inset-0 bg-gradient-to-br rounded-2xl blur-2xl opacity-20",
                      service.gradient
                    )} />
                    <img
                      src={service.image}
                      alt={service.title}
                      className="relative rounded-2xl shadow-xl w-full"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Standalone Services */}
      <section id="standalone-services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="neutral" className="mb-4">A La Carte</Badge>
            <h2 className="text-3xl font-bold text-neutral-900 mb-4">Standalone Services</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Don't need a full project? Get expert help exactly where you need it.
              Perfect for existing projects, quick fixes, or specific expertise.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {standaloneServices.map((service) => (
              <Link
                key={service.id}
                to={`/services/${service.id}`}
                className="group bg-neutral-50 rounded-xl p-6 border border-neutral-100 hover:border-brand-200 hover:shadow-lg transition-all duration-300"
              >
                <div className={cn(
                  "h-12 w-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 group-hover:scale-110 transition-transform",
                  service.gradient
                )}>
                  <service.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-neutral-900 mb-2 group-hover:text-brand-600 transition-colors">
                  {service.title}
                </h3>
                <p className="text-neutral-600 text-sm mb-4">{service.shortDescription}</p>
                <p className="text-xs text-brand-600 font-medium">{service.pricing}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="py-20 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-neutral-900 mb-4">Why work with us?</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              We're not the cheapest option. But we're reliable, transparent, and we actually care
              about the outcome — not just shipping something and moving on.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyUs.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-xl p-6 border border-neutral-100 hover:border-brand-200 hover:shadow-lg transition-all"
              >
                <div className="h-12 w-12 bg-brand-100 rounded-xl flex items-center justify-center mb-4">
                  <item.icon className="h-6 w-6 text-brand-600" />
                </div>
                <h3 className="font-bold text-neutral-900 mb-2">{item.title}</h3>
                <p className="text-neutral-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-20 bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">How we work</h2>
            <p className="text-neutral-400 max-w-2xl mx-auto">
              No mysteries. You'll know what's happening at every stage.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {process.map((item, index) => (
              <div key={item.step} className="relative">
                {index < process.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-brand-500 to-transparent z-0" />
                )}
                <div className="relative bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
                  <span className="text-4xl font-bold text-brand-500 mb-4 block">{item.step}</span>
                  <h3 className="font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-neutral-400 text-sm">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-neutral-900 mb-4">
            Have a project in mind?
          </h2>
          <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
            Tell us about it. We'll get back to you within 24 hours with our thoughts —
            even if it's just to say we're not the right fit.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/catalog">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View pricing
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline">
                Create portal account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
