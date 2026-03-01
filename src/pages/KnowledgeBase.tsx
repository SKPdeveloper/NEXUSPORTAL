import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button, Input, Badge, ParallaxHero, heroBackgrounds } from '@/components/ui'
import {
  Search,
  BookOpen,
  FileText,
  ChevronRight,
  Clock,
  ThumbsUp,
  Eye,
  Folder,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Lightbulb,
  Shield,
  Settings,
  CreditCard,
} from 'lucide-react'

interface Article {
  id: string
  title: string
  excerpt: string
  category: string
  views: number
  helpful: number
  readTime: string
  updatedAt: string
}

interface Category {
  id: string
  name: string
  icon: React.ElementType
  articleCount: number
  color: string
}

const categories: Category[] = [
  { id: 'getting-started', name: 'Getting Started', icon: Sparkles, articleCount: 8, color: 'bg-brand-500' },
  { id: 'account', name: 'Account & Profile', icon: Settings, articleCount: 12, color: 'bg-info-500' },
  { id: 'tickets', name: 'Support Tickets', icon: HelpCircle, articleCount: 15, color: 'bg-success-500' },
  { id: 'documents', name: 'Documents', icon: FileText, articleCount: 6, color: 'bg-warning-500' },
  { id: 'billing', name: 'Billing & Payments', icon: CreditCard, articleCount: 9, color: 'bg-danger-500' },
  { id: 'security', name: 'Security & Privacy', icon: Shield, articleCount: 7, color: 'bg-neutral-600' },
]

const popularArticles: Article[] = [
  {
    id: '1',
    title: 'How to create your first support ticket',
    excerpt: 'Learn the step-by-step process to submit a support request and get help from our team.',
    category: 'Getting Started',
    views: 2450,
    helpful: 189,
    readTime: '3 min',
    updatedAt: '2025-02-15',
  },
  {
    id: '2',
    title: 'Understanding ticket priorities and SLAs',
    excerpt: 'What do ticket priorities mean and how do they affect response times?',
    category: 'Support Tickets',
    views: 1823,
    helpful: 156,
    readTime: '5 min',
    updatedAt: '2025-02-10',
  },
  {
    id: '3',
    title: 'Downloading and sharing documents',
    excerpt: 'How to access, download, and share documents from your portal.',
    category: 'Documents',
    views: 1456,
    helpful: 134,
    readTime: '2 min',
    updatedAt: '2025-02-20',
  },
  {
    id: '4',
    title: 'Setting up two-factor authentication',
    excerpt: 'Secure your account with an additional layer of protection using 2FA.',
    category: 'Security & Privacy',
    views: 1234,
    helpful: 98,
    readTime: '4 min',
    updatedAt: '2025-02-18',
  },
  {
    id: '5',
    title: 'Updating your billing information',
    excerpt: 'How to update payment methods and billing contact details.',
    category: 'Billing & Payments',
    views: 987,
    helpful: 76,
    readTime: '2 min',
    updatedAt: '2025-02-22',
  },
]

const recentArticles: Article[] = [
  {
    id: '6',
    title: 'New: Project milestone notifications',
    excerpt: 'Get notified when your projects reach important milestones.',
    category: 'Getting Started',
    views: 234,
    helpful: 45,
    readTime: '2 min',
    updatedAt: '2025-02-28',
  },
  {
    id: '7',
    title: 'Enhanced document preview features',
    excerpt: 'Preview PDFs, images, and documents directly in your browser.',
    category: 'Documents',
    views: 189,
    helpful: 32,
    readTime: '3 min',
    updatedAt: '2025-02-27',
  },
  {
    id: '8',
    title: 'Mobile app: Quick ticket creation',
    excerpt: 'Submit tickets on the go with our updated mobile experience.',
    category: 'Support Tickets',
    views: 156,
    helpful: 28,
    readTime: '2 min',
    updatedAt: '2025-02-26',
  },
]

export function KnowledgeBasePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const filteredArticles = popularArticles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = !selectedCategory || article.category.toLowerCase().replace(/\s+/g, '-') === selectedCategory

    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-8">
      {/* Header with search and Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.kb}
        overlayGradient="from-brand-600/90 via-brand-700/85 to-brand-800/90"
        className="rounded-2xl"
        minHeight="auto"
      >
        <div className="p-8 text-white">
          <div className="max-w-2xl mx-auto text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-80" />
            <h1 className="text-3xl font-bold mb-2">Knowledge Base</h1>
            <p className="text-brand-100 mb-6">
              Find answers, guides, and helpful resources to get the most out of your portal.
            </p>
            <div className="relative max-w-lg mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search for articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 rounded-full bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
          </div>
        </div>
      </ParallaxHero>

      {/* Categories grid */}
      <div>
        <h2 className="text-lg font-semibold text-neutral-900 mb-4">Browse by Category</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
              className={cn(
                'flex items-center gap-4 p-4 rounded-xl border text-left transition-all',
                selectedCategory === category.id
                  ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20'
                  : 'border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm'
              )}
            >
              <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center', category.color)}>
                <category.icon className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-neutral-900">{category.name}</h3>
                <p className="text-sm text-neutral-500">{category.articleCount} articles</p>
              </div>
              <ChevronRight className="h-5 w-5 text-neutral-400" />
            </button>
          ))}
        </div>
      </div>

      {/* Articles grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Popular articles */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-neutral-900">
              {selectedCategory
                ? `${categories.find((c) => c.id === selectedCategory)?.name} Articles`
                : 'Popular Articles'}
            </h2>
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-sm text-brand-500 hover:text-brand-600"
              >
                Clear filter
              </button>
            )}
          </div>

          <div className="space-y-4">
            {filteredArticles.map((article) => (
              <Link
                key={article.id}
                to={`/kb/${article.id}`}
                className="block bg-white border border-neutral-200 rounded-xl p-5 hover:border-brand-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-brand-100 transition-colors">
                    <FileText className="h-5 w-5 text-brand-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="neutral" size="sm">{article.category}</Badge>
                      <span className="text-xs text-neutral-400">•</span>
                      <span className="text-xs text-neutral-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {article.readTime} read
                      </span>
                    </div>
                    <h3 className="font-semibold text-neutral-900 mb-1 group-hover:text-brand-600 transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-sm text-neutral-600 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-neutral-500">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {article.views.toLocaleString()} views
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3" />
                        {article.helpful} found helpful
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-neutral-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}

            {filteredArticles.length === 0 && (
              <div className="text-center py-12 bg-white border border-neutral-200 rounded-xl">
                <Lightbulb className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                <p className="text-neutral-500">No articles found matching your search.</p>
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedCategory(null)
                  }}
                  className="text-brand-500 hover:text-brand-600 text-sm mt-2"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recently updated */}
          <div className="bg-white border border-neutral-200 rounded-xl p-5">
            <h3 className="font-semibold text-neutral-900 mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-neutral-400" />
              Recently Updated
            </h3>
            <div className="space-y-4">
              {recentArticles.map((article) => (
                <Link
                  key={article.id}
                  to={`/kb/${article.id}`}
                  className="block group"
                >
                  <p className="text-sm font-medium text-neutral-900 group-hover:text-brand-600 transition-colors">
                    {article.title}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Updated {article.updatedAt}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Quick tips */}
          <div className="bg-gradient-to-br from-brand-50 to-brand-100 border border-brand-200 rounded-xl p-5">
            <h3 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-brand-500" />
              Quick Tips
            </h3>
            <ul className="space-y-3 text-sm text-neutral-700">
              <li className="flex items-start gap-2">
                <span className="text-brand-500">•</span>
                Use keywords in your search for best results
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-500">•</span>
                Filter by category to narrow down articles
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-500">•</span>
                Can't find what you need? Submit a ticket
              </li>
            </ul>
          </div>

          {/* Need help CTA */}
          <div className="bg-neutral-900 rounded-xl p-5 text-white">
            <h3 className="font-semibold mb-2">Still need help?</h3>
            <p className="text-neutral-400 text-sm mb-4">
              Can't find the answer you're looking for? Our support team is here to help.
            </p>
            <Link to="/tickets/new">
              <Button className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Submit a Ticket
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
