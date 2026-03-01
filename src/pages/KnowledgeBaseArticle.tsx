import { useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button, Badge } from '@/components/ui'
import {
  ArrowLeft,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Share2,
  BookOpen,
  ChevronRight,
  CheckCircle,
  Copy,
  ExternalLink,
  MessageSquare,
} from 'lucide-react'
import { toast } from '@/stores/uiStore'

// Full article content database
const articleContent: Record<string, {
  id: string
  title: string
  category: string
  readTime: string
  views: number
  helpful: number
  updatedAt: string
  content: React.ReactNode
  relatedArticles: string[]
}> = {
  '1': {
    id: '1',
    title: 'How to create your first support ticket',
    category: 'Getting Started',
    readTime: '3 min',
    views: 2450,
    helpful: 189,
    updatedAt: '2026-02-15',
    relatedArticles: ['2', '3'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Creating a support ticket is straightforward. Follow these steps to get help from our team quickly.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Step 1: Navigate to Tickets</h2>
        <p className="mb-4">
          From your dashboard, click on <strong>Tickets</strong> in the left sidebar. You'll see a list of your existing tickets (if any) and a button to create a new one.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Step 2: Click "New Ticket"</h2>
        <p className="mb-4">
          Click the <strong>New Ticket</strong> button in the top right corner. This opens the ticket creation form.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Step 3: Fill in the Details</h2>
        <ul className="list-disc pl-6 space-y-2 mb-4">
          <li><strong>Subject:</strong> A brief summary of your issue (e.g., "Transaction not showing in dashboard")</li>
          <li><strong>Category:</strong> Select the most relevant category (Technical, Billing, Feature Question, etc.)</li>
          <li><strong>Description:</strong> Provide as much detail as possible. Include steps to reproduce the issue, error messages, and what you expected to happen.</li>
          <li><strong>Priority:</strong> Normal for most issues. Use High or Urgent only if it's blocking your work.</li>
        </ul>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Step 4: Attach Files (Optional)</h2>
        <p className="mb-4">
          If you have screenshots or files that help explain the issue, drag and drop them into the attachment area. We support PNG, JPG, PDF, and other common formats up to 25 MB each.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Step 5: Submit</h2>
        <p className="mb-4">
          Click <strong>Submit Ticket</strong>. You'll receive a confirmation with your ticket number (e.g., TKT-0042). You can use this number to reference your ticket in future communications.
        </p>

        <div className="bg-brand-50 border border-brand-200 rounded-lg p-4 mt-8">
          <h3 className="font-semibold text-brand-900 mb-2">Pro tip</h3>
          <p className="text-brand-700">
            The more context you provide upfront, the faster we can resolve your issue. Include transaction IDs, dates, and exact error messages whenever possible.
          </p>
        </div>
      </>
    ),
  },
  '2': {
    id: '2',
    title: 'Understanding ticket priorities and SLAs',
    category: 'Support Tickets',
    readTime: '5 min',
    views: 1823,
    helpful: 156,
    updatedAt: '2026-02-10',
    relatedArticles: ['1', '3'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Learn how ticket priorities affect response times and what to expect from our service level agreements.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Priority Levels</h2>

        <div className="space-y-4 mb-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-900 mb-1">Urgent</h3>
            <p className="text-red-700 text-sm mb-2">Response time: 4 hours</p>
            <p className="text-neutral-600">Use for critical issues that completely block your work. Examples: login failures, data loss, security concerns.</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="font-semibold text-amber-900 mb-1">High</h3>
            <p className="text-amber-700 text-sm mb-2">Response time: 8 hours</p>
            <p className="text-neutral-600">Significant issues that impact your work but have workarounds. Examples: feature malfunctions, slow performance.</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-1">Normal</h3>
            <p className="text-blue-700 text-sm mb-2">Response time: 24 hours</p>
            <p className="text-neutral-600">Standard priority for most issues. Use this for general questions and non-urgent problems.</p>
          </div>

          <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
            <h3 className="font-semibold text-neutral-900 mb-1">Low</h3>
            <p className="text-neutral-500 text-sm mb-2">Response time: 48 hours</p>
            <p className="text-neutral-600">Minor issues, suggestions, or cosmetic problems that don't affect functionality.</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">What is an SLA?</h2>
        <p className="mb-4">
          SLA stands for Service Level Agreement. It's our commitment to respond to your ticket within a specific timeframe based on its priority.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">SLA Timer</h2>
        <p className="mb-4">
          When you create a ticket, an SLA timer starts. The timer shows how much time remains before our first response is due. Note that the timer only runs during business hours (Monday-Friday, 9 AM - 6 PM).
        </p>

        <div className="bg-success-50 border border-success-200 rounded-lg p-4 mt-8">
          <h3 className="font-semibold text-success-900 mb-2">Good to know</h3>
          <p className="text-success-700">
            We often respond faster than the SLA guarantees. The times above are maximum response times, not averages.
          </p>
        </div>
      </>
    ),
  },
  '3': {
    id: '3',
    title: 'Downloading and sharing documents',
    category: 'Documents',
    readTime: '2 min',
    views: 1456,
    helpful: 134,
    updatedAt: '2026-02-20',
    relatedArticles: ['1', '4'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Learn how to access, download, and work with documents shared with you through the portal.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Viewing Documents</h2>
        <p className="mb-4">
          Navigate to <strong>Documents</strong> in the sidebar. You'll see all documents shared with you, organized by category (Contracts, Reports, Technical, Design).
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Downloading</h2>
        <p className="mb-4">
          Click the download icon on any document card, or open the document details and click <strong>Download</strong>. The file will be saved to your default downloads folder.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Document Versions</h2>
        <p className="mb-4">
          Some documents have multiple versions. You can see the version history in the document details panel and download any previous version if needed.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Watermarks</h2>
        <p className="mb-4">
          Certain sensitive documents (like contracts) may have watermarks applied. This is for security purposes and includes your name and download date.
        </p>

        <div className="bg-warning-50 border border-warning-200 rounded-lg p-4 mt-8">
          <h3 className="font-semibold text-warning-900 mb-2">Note</h3>
          <p className="text-warning-700">
            Some documents have expiration dates. Make sure to download important files before they expire.
          </p>
        </div>
      </>
    ),
  },
  '4': {
    id: '4',
    title: 'Setting up two-factor authentication',
    category: 'Security & Privacy',
    readTime: '4 min',
    views: 1234,
    helpful: 98,
    updatedAt: '2026-02-18',
    relatedArticles: ['5'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Protect your account with an extra layer of security using two-factor authentication (2FA).
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Why Use 2FA?</h2>
        <p className="mb-4">
          Even if someone gets your password, they won't be able to log in without access to your phone. 2FA dramatically reduces the risk of unauthorized access.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Setting Up 2FA</h2>
        <ol className="list-decimal pl-6 space-y-3 mb-6">
          <li>Go to <strong>Settings → Security</strong></li>
          <li>Click <strong>Enable Two-Factor Authentication</strong></li>
          <li>Download an authenticator app (Google Authenticator, Authy, or 1Password)</li>
          <li>Scan the QR code with your authenticator app</li>
          <li>Enter the 6-digit code to verify</li>
          <li>Save your backup codes in a secure location</li>
        </ol>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Backup Codes</h2>
        <p className="mb-4">
          You'll receive 10 backup codes. Store these securely — they're your only way to log in if you lose access to your authenticator app. Each code can only be used once.
        </p>

        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 mt-8">
          <h3 className="font-semibold text-danger-900 mb-2">Important</h3>
          <p className="text-danger-700">
            Never share your backup codes or QR code with anyone. Our support team will never ask for these.
          </p>
        </div>
      </>
    ),
  },
  '5': {
    id: '5',
    title: 'Updating your billing information',
    category: 'Billing & Payments',
    readTime: '2 min',
    views: 987,
    helpful: 76,
    updatedAt: '2026-02-22',
    relatedArticles: ['1'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Keep your payment methods and billing contact details up to date.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Updating Payment Method</h2>
        <ol className="list-decimal pl-6 space-y-3 mb-6">
          <li>Go to <strong>Settings → Billing</strong></li>
          <li>Click <strong>Update Payment Method</strong></li>
          <li>Enter your new card details</li>
          <li>Click <strong>Save</strong></li>
        </ol>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Updating Billing Address</h2>
        <p className="mb-4">
          Your billing address appears on invoices. To update it, go to <strong>Settings → Billing → Billing Address</strong> and make your changes.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Downloading Invoices</h2>
        <p className="mb-4">
          All invoices are available in <strong>Settings → Billing → Invoice History</strong>. Click on any invoice to download a PDF.
        </p>
      </>
    ),
  },
  '6': {
    id: '6',
    title: 'New: Project milestone notifications',
    category: 'Getting Started',
    readTime: '2 min',
    views: 234,
    helpful: 45,
    updatedAt: '2026-02-28',
    relatedArticles: ['7'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Stay informed about your project progress with automated milestone notifications.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">What Are Milestone Notifications?</h2>
        <p className="mb-4">
          When your project reaches a milestone (like completing a design phase or launching a feature), you'll automatically receive a notification.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">How to Enable</h2>
        <p className="mb-4">
          Milestone notifications are enabled by default. You can customize them in <strong>Settings → Notifications</strong>.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Notification Channels</h2>
        <ul className="list-disc pl-6 space-y-2 mb-4">
          <li><strong>In-app:</strong> Bell icon in the header</li>
          <li><strong>Email:</strong> Sent to your account email</li>
          <li><strong>Mobile:</strong> Coming soon</li>
        </ul>
      </>
    ),
  },
  '7': {
    id: '7',
    title: 'Enhanced document preview features',
    category: 'Documents',
    readTime: '3 min',
    views: 189,
    helpful: 32,
    updatedAt: '2026-02-27',
    relatedArticles: ['3'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Preview PDFs, images, and documents directly in your browser without downloading.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Supported Formats</h2>
        <ul className="list-disc pl-6 space-y-2 mb-4">
          <li>PDF documents</li>
          <li>Images (PNG, JPG, GIF, WebP)</li>
          <li>Text files</li>
        </ul>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Using Preview</h2>
        <p className="mb-4">
          Click the eye icon on any document card to open the preview. Use the toolbar to zoom, navigate pages, or download.
        </p>
      </>
    ),
  },
  '8': {
    id: '8',
    title: 'Mobile app: Quick ticket creation',
    category: 'Support Tickets',
    readTime: '2 min',
    views: 156,
    helpful: 28,
    updatedAt: '2026-02-26',
    relatedArticles: ['1', '2'],
    content: (
      <>
        <p className="text-lg text-neutral-600 mb-6">
          Submit tickets on the go with our mobile-optimized experience.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Mobile Web App</h2>
        <p className="mb-4">
          The portal is fully responsive. Just open it in your phone's browser and you can create tickets, view documents, and check project status.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Quick Ticket Feature</h2>
        <p className="mb-4">
          On mobile, we've streamlined the ticket form. You can quickly describe your issue and submit — all the optional fields are collapsed by default.
        </p>

        <h2 className="text-xl font-bold text-neutral-900 mt-8 mb-4">Photo Attachments</h2>
        <p className="mb-4">
          On mobile, you can attach photos directly from your camera or photo library. Great for capturing screenshots of issues.
        </p>
      </>
    ),
  },
}

export function KnowledgeBaseArticlePage() {
  const { articleId } = useParams<{ articleId: string }>()
  const [wasHelpful, setWasHelpful] = useState<boolean | null>(null)

  const article = articleId ? articleContent[articleId] : null

  if (!article) {
    return <Navigate to="/kb" replace />
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard')
  }

  const handleFeedback = (helpful: boolean) => {
    setWasHelpful(helpful)
    toast.success(helpful ? 'Thanks for the feedback!' : 'Sorry this wasn\'t helpful. We\'ll work on improving it.')
  }

  const relatedArticles = article.relatedArticles
    .map(id => articleContent[id])
    .filter(Boolean)

  return (
    <div className="max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-neutral-500 mb-6">
        <Link to="/kb" className="hover:text-brand-600">Knowledge Base</Link>
        <ChevronRight className="h-4 w-4" />
        <span>{article.category}</span>
      </div>

      {/* Back link */}
      <Link
        to="/kb"
        className="inline-flex items-center gap-2 text-neutral-500 hover:text-neutral-700 mb-8 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Knowledge Base
      </Link>

      {/* Article */}
      <article className="bg-white border border-neutral-200 rounded-2xl p-8 lg:p-10">
        {/* Header */}
        <div className="mb-8 pb-8 border-b border-neutral-100">
          <Badge variant="neutral" className="mb-4">{article.category}</Badge>
          <h1 className="text-3xl font-bold text-neutral-900 mb-4">{article.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-500">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {article.readTime} read
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              {article.views.toLocaleString()} views
            </span>
            <span>Updated {article.updatedAt}</span>
          </div>
        </div>

        {/* Content */}
        <div className="prose prose-neutral max-w-none">
          {article.content}
        </div>

        {/* Feedback */}
        <div className="mt-12 pt-8 border-t border-neutral-100">
          <div className="text-center">
            <p className="text-neutral-700 font-medium mb-4">Was this article helpful?</p>
            {wasHelpful === null ? (
              <div className="flex justify-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => handleFeedback(true)}
                  leftIcon={<ThumbsUp className="h-4 w-4" />}
                >
                  Yes, helpful
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleFeedback(false)}
                  leftIcon={<ThumbsDown className="h-4 w-4" />}
                >
                  Not really
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-success-600">
                <CheckCircle className="h-5 w-5" />
                <span>Thanks for your feedback!</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleCopyLink} leftIcon={<Copy className="h-4 w-4" />}>
            Copy link
          </Button>
          <Link to="/tickets/new">
            <Button variant="ghost" size="sm" leftIcon={<MessageSquare className="h-4 w-4" />}>
              Still need help? Open a ticket
            </Button>
          </Link>
        </div>
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">Related articles</h2>
          <div className="grid gap-4">
            {relatedArticles.map(related => (
              <Link
                key={related.id}
                to={`/kb/${related.id}`}
                className="bg-white border border-neutral-200 rounded-xl p-5 hover:border-brand-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <Badge variant="neutral" size="sm" className="mb-2">{related.category}</Badge>
                    <h3 className="font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors">
                      {related.title}
                    </h3>
                  </div>
                  <ExternalLink className="h-5 w-5 text-neutral-300 group-hover:text-brand-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
