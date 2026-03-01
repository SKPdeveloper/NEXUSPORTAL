import { Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui'
import {
  Zap,
  Eye,
  Shield,
  Users,
  ArrowRight,
  Globe,
  Code2,
  Sparkles,
  Heart,
  Target,
  Rocket,
  Award,
  MapPin,
  Clock,
  CheckCircle,
  Building2,
  Lightbulb,
  TrendingUp,
  Star,
  Coffee,
  Briefcase,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Hook for animated number counting
function useCountUp(end: number, duration: number = 2000, start: number = 0) {
  const [count, setCount] = useState(start)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.3 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) return

    const startTime = Date.now()
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeOut = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(start + (end - start) * easeOut))

      if (progress >= 1) {
        clearInterval(timer)
        setCount(end)
      }
    }, 16)

    return () => clearInterval(timer)
  }, [isVisible, end, duration, start])

  return { count, ref }
}

// Team
const team = [
  {
    name: 'Anna Kowalski',
    role: 'CEO & Co-founder',
    bio: 'Former McKinsey consultant. Led digital transformation at Fortune 500 companies before starting Veltora.',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'David Chen',
    role: 'CTO & Co-founder',
    bio: 'Ex-Google engineer. Built scalable systems serving millions. Obsessed with performance and clean code.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Maria Silva',
    role: 'Head of Design',
    bio: 'Design veteran from Spotify and Figma. Believes great software should feel invisible.',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'James Wilson',
    role: 'Lead Engineer',
    bio: 'Full-stack wizard. Open source contributor. Runs on coffee and mechanical keyboards.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
  },
]

// Extended company history
const timeline = [
  {
    year: '2016',
    title: 'The Problem',
    description: 'David was working at a consulting firm, drowning in spreadsheets, shared drives, and endless email chains with clients. There had to be a better way.',
    icon: Lightbulb,
  },
  {
    year: '2017',
    title: 'First Prototype',
    description: 'Anna and David built the first version on weekends. A simple portal that let clients track project status without calling their account manager every day.',
    icon: Code2,
  },
  {
    year: '2018',
    title: 'Official Launch',
    description: 'Quit our jobs. Incorporated in Poland. Signed our first 10 paying customers. Revenue: €2,400/month. Team: just us two.',
    icon: Rocket,
  },
  {
    year: '2019',
    title: 'Product-Market Fit',
    description: 'Word spread. Agencies and consulting firms started reaching out. We added ticketing, document sharing, and real-time notifications. Team grew to 8.',
    icon: TrendingUp,
  },
  {
    year: '2020',
    title: 'Remote-First',
    description: 'The pandemic hit. We were already remote. Our customers needed better tools. We shipped more features in 2020 than the previous two years combined.',
    icon: Globe,
  },
  {
    year: '2021',
    title: 'Series A',
    description: 'Raised €4.2M from Point Nine Capital. Expanded to 40 countries. Crossed 50,000 users. Hired our first dedicated customer success team.',
    icon: Building2,
  },
  {
    year: '2022',
    title: 'Enterprise Push',
    description: 'Added SSO, audit logs, custom branding, and SOC 2 compliance. Won contracts with companies we used to admire from the outside.',
    icon: Shield,
  },
  {
    year: '2023',
    title: 'Platform Evolution',
    description: 'Launched API v2, webhooks, and integrations with 40+ tools. Partners started building on top of Veltora. The ecosystem was born.',
    icon: Code2,
  },
  {
    year: '2024',
    title: 'AI Features',
    description: 'Introduced smart ticket routing, automated summaries, and predictive analytics. Not because AI is trendy — because it actually helps.',
    icon: Sparkles,
  },
  {
    year: '2025',
    title: 'Today',
    description: '120,000+ active users. 28 team members across 12 time zones. Still founder-led. Still shipping every week. Still answering support tickets personally.',
    icon: Star,
  },
]

export function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="inline-flex items-center gap-2 text-brand-600 text-sm font-medium bg-brand-50 px-4 py-2 rounded-full mb-6 border border-brand-100">
                <Sparkles className="h-4 w-4" />
                About Veltora
              </span>
              <h1 className="text-4xl sm:text-5xl font-bold text-neutral-900 leading-tight mb-6">
                We build software for people who hate software.
              </h1>
              <p className="text-xl text-neutral-600 leading-relaxed mb-8">
                Veltora started because we were tired of the tools we had to use at work. Project management apps that needed project managers to manage them. CRMs that felt like punishment. Portals that made clients dread logging in.
              </p>
              <p className="text-lg text-neutral-600 leading-relaxed mb-8">
                So we built something different. A client portal that's actually pleasant to use. That loads fast, looks good, and doesn't require a training session. That makes both your team and your clients feel like competent adults.
              </p>
              <p className="text-lg text-neutral-600 leading-relaxed">
                We're a small team based in Europe, serving customers worldwide. We're profitable, independent, and plan to stay that way. No growth-at-all-costs mentality. No VC pressure to ship half-baked features. Just steady, thoughtful progress on software we're proud of.
              </p>
            </div>

            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop"
                alt="Team collaboration"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 border border-neutral-100 hidden lg:block">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900">Bootstrapped & Profitable</p>
                    <p className="text-sm text-neutral-500">No VC pressure, just great software</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-16 bg-neutral-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-2xl lg:text-3xl text-white leading-relaxed font-light">
            "Our mission is simple: make the software that sits between you and your clients
            <span className="text-brand-400 font-medium"> disappear</span>.
            Not literally — but it should be so intuitive, so fast, so reliable that you forget it's even there."
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <img
              src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face"
              alt="Anna Kowalski"
              className="h-12 w-12 rounded-full border-2 border-brand-500"
            />
            <div className="text-left">
              <p className="text-white font-medium">Anna Kowalski</p>
              <p className="text-neutral-400 text-sm">CEO & Co-founder</p>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline Section - Expanded */}
      <section className="py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 text-brand-600 text-sm font-medium mb-4">
              <Clock className="h-4 w-4" />
              Our Journey
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
              From frustration to 120,000 users
            </h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Every company has an origin story. Here's ours — the whole thing, not just the highlights.
            </p>
          </div>

          {/* Vertical timeline */}
          <div className="relative max-w-3xl mx-auto">
            {/* Center line */}
            <div className="absolute left-8 lg:left-1/2 lg:-translate-x-px top-0 bottom-0 w-0.5 bg-gradient-to-b from-brand-500 via-purple-500 to-brand-500" />

            <div className="space-y-8">
              {timeline.map((item, index) => {
                const Icon = item.icon
                const isEven = index % 2 === 0

                return (
                  <div
                    key={item.year}
                    className={cn(
                      "relative flex items-start gap-6",
                      "lg:gap-0"
                    )}
                  >
                    {/* Desktop: alternating sides */}
                    <div className={cn(
                      "hidden lg:block lg:w-1/2",
                      isEven ? "lg:pr-12 lg:text-right" : "lg:order-2 lg:pl-12"
                    )}>
                      <div className={cn(
                        "bg-white rounded-xl p-5 shadow-md border border-neutral-100 hover:shadow-lg transition-shadow",
                        isEven ? "ml-auto" : "mr-auto",
                        "max-w-md"
                      )}>
                        <p className="text-brand-600 font-bold text-sm mb-1">{item.year}</p>
                        <h3 className="text-lg font-bold text-neutral-900 mb-2">{item.title}</h3>
                        <p className="text-neutral-600 text-sm leading-relaxed">{item.description}</p>
                      </div>
                    </div>

                    {/* Center dot */}
                    <div className="absolute left-8 lg:left-1/2 -translate-x-1/2 flex items-center justify-center z-10">
                      <div className="h-10 w-10 rounded-full bg-white border-4 border-brand-500 shadow-lg flex items-center justify-center">
                        <Icon className="h-4 w-4 text-brand-600" />
                      </div>
                    </div>

                    {/* Placeholder for desktop */}
                    <div className={cn(
                      "hidden lg:block lg:w-1/2",
                      isEven ? "lg:order-2" : ""
                    )} />

                    {/* Mobile version */}
                    <div className="lg:hidden pl-16 flex-1">
                      <div className="bg-white rounded-xl p-5 shadow-md border border-neutral-100">
                        <p className="text-brand-600 font-bold text-sm mb-1">{item.year}</p>
                        <h3 className="text-lg font-bold text-neutral-900 mb-2">{item.title}</h3>
                        <p className="text-neutral-600 text-sm leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div className="lg:sticky lg:top-24">
              <span className="inline-flex items-center gap-2 text-brand-600 text-sm font-medium mb-4">
                <Heart className="h-4 w-4" />
                Our Values
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-6">
                Principles we actually follow
              </h2>
              <p className="text-lg text-neutral-600 leading-relaxed mb-6">
                Every company lists values on their website. Most are generic enough to apply to anyone.
                These are ours — specific enough that they sometimes cost us money or force us to make
                unpopular decisions.
              </p>
              <img
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop"
                alt="Team discussion"
                className="rounded-xl shadow-lg hidden lg:block"
              />
            </div>

            <div className="space-y-6">
              <ValueCard
                icon={Zap}
                title="Speed is a feature"
                description="We obsess over load times, perceived performance, and responsiveness. If something feels slow, it is slow — regardless of what the metrics say. We've rejected features because they added 200ms to page load. We'll do it again."
              />
              <ValueCard
                icon={Eye}
                title="Clarity over cleverness"
                description="We choose the simple word over the impressive one. The obvious UI pattern over the novel one. Our job is to solve your problem, not to show you how sophisticated our thinking is. If a five-year-old can't figure out the interface, we've failed."
              />
              <ValueCard
                icon={Shield}
                title="Your data stays yours"
                description="We don't sell data. We don't run ads. We don't have 'data partnerships' with third parties. We charge money for software that works. That's the whole model. If that ever changes, we'll tell you first."
              />
              <ValueCard
                icon={Users}
                title="Support is part of the product"
                description="You shouldn't need to post in a community forum and wait three days to get a feature explained. We're here. We respond. Usually within hours, sometimes within minutes. Real people, not chatbots."
              />
              <ValueCard
                icon={Coffee}
                title="Sustainable pace"
                description="We don't glorify burnout. Nobody here works 80-hour weeks. We ship every week because we've been doing this for years — not because we're sprinting. Companies that burn bright tend to burn out."
              />
              <ValueCard
                icon={Target}
                title="Opinionated defaults"
                description="We make decisions so you don't have to. Our software works out of the box. You can customize it, but you shouldn't have to. Every setting we add is an admission that we couldn't decide."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 text-brand-400 text-sm font-medium mb-4">
              <Users className="h-4 w-4" />
              Leadership Team
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              The people behind the product
            </h2>
            <p className="text-neutral-400 max-w-2xl mx-auto">
              We're a small team of 28. Here's the leadership — but honestly, everyone here ships code,
              talks to customers, and shapes the product.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:border-brand-500/50 transition-all group"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-white font-semibold text-lg">{member.name}</h3>
                  <p className="text-brand-400 text-sm mb-3">{member.role}</p>
                  <p className="text-neutral-400 text-sm leading-relaxed">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-neutral-400">
              Plus 24 more incredible people across engineering, design, customer success, and operations.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-brand-500 to-brand-600 rounded-3xl p-12 relative overflow-hidden">
            <div className="relative grid grid-cols-2 lg:grid-cols-5 gap-8">
              <AnimatedStatItem value={120000} suffix="+" label="Active users" />
              <AnimatedStatItem value={40} label="Countries" />
              <AnimatedStatItem value={28} label="Team members" />
              <AnimatedStatItem value={4.8} decimal label="Avg rating" suffix="/5" />
              <AnimatedStatItem value={2} prefix="<" suffix="h" label="Response time" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-6">
            Want to work with us?
          </h2>
          <p className="text-xl text-neutral-600 mb-10 max-w-2xl mx-auto">
            Ready to start your next project? Check out our pricing and create an account.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/catalog">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View pricing
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline">
                Create account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function ValueCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="bg-neutral-50 rounded-xl p-6 border border-neutral-100 hover:border-brand-200 hover:bg-white transition-all">
      <div className="flex items-start gap-4">
        <div className="h-10 w-10 bg-brand-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <Icon className="h-5 w-5 text-brand-600" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-neutral-900 mb-2">{title}</h3>
          <p className="text-neutral-600 leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  )
}

function AnimatedStatItem({
  value,
  label,
  prefix = '',
  suffix = '',
  decimal = false,
}: {
  value: number
  label: string
  prefix?: string
  suffix?: string
  decimal?: boolean
}) {
  const { count, ref } = useCountUp(decimal ? Math.floor(value * 10) : value)

  return (
    <div ref={ref} className="text-center">
      <p className="text-3xl lg:text-4xl font-bold text-white mb-2">
        {prefix}
        {decimal ? (count / 10).toFixed(1) : count.toLocaleString()}
        {suffix}
      </p>
      <p className="text-brand-100">{label}</p>
    </div>
  )
}
