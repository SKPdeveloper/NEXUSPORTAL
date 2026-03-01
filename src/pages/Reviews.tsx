import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useReviewStore, type Review, type ReviewStatus } from '@/stores/reviewStore'
import { toast } from '@/stores/uiStore'
import { Button, Badge, Input, Textarea } from '@/components/ui'
import {
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Trash2,
  MessageSquare,
  Users,
  Calendar,
  Quote,
  Send,
  Building2,
} from 'lucide-react'

// Status configuration
const statusConfig: Record<ReviewStatus, {
  label: string
  icon: React.ElementType
  color: string
  bg: string
  badgeVariant: 'warning' | 'success' | 'danger'
}> = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-amber-600',
    bg: 'bg-amber-100',
    badgeVariant: 'warning',
  },
  approved: {
    label: 'Published',
    icon: CheckCircle,
    color: 'text-green-600',
    bg: 'bg-green-100',
    badgeVariant: 'success',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    color: 'text-red-600',
    bg: 'bg-red-100',
    badgeVariant: 'danger',
  },
}

// Star rating component
function StarRating({
  value,
  onChange,
  readonly = false,
  size = 'md',
}: {
  value: number
  onChange?: (rating: number) => void
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
}) {
  const [hover, setHover] = useState(0)
  const sizeClass = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => setHover(0)}
          className={cn(
            'transition-transform',
            !readonly && 'hover:scale-110 cursor-pointer',
            readonly && 'cursor-default'
          )}
        >
          <Star
            className={cn(
              sizeClass,
              'transition-colors',
              (hover || value) >= star
                ? 'fill-amber-400 text-amber-400'
                : 'fill-neutral-200 text-neutral-200'
            )}
          />
        </button>
      ))}
    </div>
  )
}

// Review card component (for manager)
function ReviewCard({
  review,
  onApprove,
  onReject,
  onDelete,
  isManager,
}: {
  review: Review
  onApprove?: () => void
  onReject?: () => void
  onDelete?: () => void
  isManager: boolean
}) {
  const config = statusConfig[review.status]
  const StatusIcon = config.icon

  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="p-5 border-b border-neutral-100">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {review.authorAvatar ? (
              <img
                src={review.authorAvatar}
                alt={review.authorName}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {review.authorName.split(' ').map(n => n[0]).join('')}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-neutral-900">{review.authorName}</h3>
              <p className="text-sm text-neutral-500">
                {review.authorRole}, {review.authorCompany}
              </p>
            </div>
          </div>
          <Badge variant={config.badgeVariant} size="sm">
            <StatusIcon className="h-3.5 w-3.5 mr-1" />
            {config.label}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <StarRating value={review.rating} readonly size="sm" />
          <span className="text-sm text-neutral-500">
            {new Date(review.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
        <p className="text-neutral-700 leading-relaxed">"{review.text}"</p>

        {review.projectName && (
          <p className="text-sm text-neutral-500 mt-3">
            Project: {review.projectName}
          </p>
        )}
      </div>

      {/* Action buttons */}
      {isManager && review.status === 'pending' && (
        <div className="px-5 pb-5 flex gap-2">
          <Button
            size="sm"
            onClick={onApprove}
            leftIcon={<CheckCircle className="h-4 w-4" />}
            className="flex-1"
          >
            Publish
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onReject}
            leftIcon={<XCircle className="h-4 w-4" />}
            className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
          >
            Reject
          </Button>
        </div>
      )}

      {isManager && review.status !== 'pending' && (
        <div className="px-5 pb-5">
          <Button
            size="sm"
            variant="ghost"
            onClick={onDelete}
            leftIcon={<Trash2 className="h-4 w-4" />}
            className="text-neutral-500 hover:text-red-600 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      )}
    </div>
  )
}

// Review submission form (for client)
function SubmitReviewForm({ onSubmit }: { onSubmit: () => void }) {
  const { user } = useAuthStore()
  const { createReview } = useReviewStore()
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !text.trim()) return

    setIsSubmitting(true)
    try {
      await createReview({
        rating: rating as 1 | 2 | 3 | 4 | 5,
        text: text.trim(),
      })
      toast.success('Review submitted! It will be published after moderation.')
      setText('')
      setRating(5)
      onSubmit()
    } catch {
      toast.error('Failed to submit review. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-brand-500" />
        Share your experience
      </h3>

      <div className="mb-4">
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Your rating
        </label>
        <StarRating value={rating} onChange={setRating} size="lg" />
      </div>

      <Textarea
        label="Your review"
        placeholder="Tell us about your experience working with us..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        helper="Your review will be visible on our website after approval."
      />

      <Button
        type="submit"
        loading={isSubmitting}
        disabled={!text.trim()}
        leftIcon={<Send className="h-4 w-4" />}
        className="mt-4"
      >
        Submit review
      </Button>
    </form>
  )
}

export function ReviewsPage() {
  const { user } = useAuthStore()
  const {
    reviews,
    getPublishedReviews,
    getUserReviews,
    approveReview,
    rejectReview,
    deleteReview,
    getPendingCount,
  } = useReviewStore()

  const isManager = user?.role === 'manager' || user?.role === 'admin'
  const isClient = user?.role === 'client'

  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)

  // Filter reviews
  const filteredReviews = (isManager ? reviews : getUserReviews(user?.id || '')).filter((review) => {
    if (statusFilter !== 'all' && review.status !== statusFilter) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      return (
        review.authorName.toLowerCase().includes(q) ||
        review.authorCompany.toLowerCase().includes(q) ||
        review.text.toLowerCase().includes(q)
      )
    }
    return true
  })

  const pendingCount = getPendingCount()
  const publishedCount = getPublishedReviews().length

  const handleApprove = (id: string) => {
    approveReview(id, user?.displayName || 'Manager')
    toast.success('Review published!')
  }

  const handleReject = (id: string) => {
    rejectReview(id, user?.displayName || 'Manager')
    toast.success('Review rejected.')
  }

  const handleDelete = (id: string) => {
    deleteReview(id)
    toast.success('Review deleted.')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">
            {isManager ? 'Review Moderation' : 'My Reviews'}
          </h1>
          <p className="text-neutral-500">
            {isManager
              ? 'Approve or reject client reviews before publication'
              : 'Share your feedback and see your submitted reviews'}
          </p>
        </div>
        {isManager && pendingCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl">
            <Clock className="h-5 w-5 text-amber-600" />
            <span className="text-sm font-medium text-amber-800">
              {pendingCount} awaiting review
            </span>
          </div>
        )}
      </div>

      {/* Statistics for manager */}
      {isManager && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{pendingCount}</p>
              <p className="text-sm text-neutral-500">Pending</p>
            </div>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{publishedCount}</p>
              <p className="text-sm text-neutral-500">Published</p>
            </div>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-brand-100 flex items-center justify-center">
              <Star className="h-6 w-6 text-brand-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {publishedCount > 0
                  ? (getPublishedReviews().reduce((acc, r) => acc + r.rating, 0) / publishedCount).toFixed(1)
                  : '—'}
              </p>
              <p className="text-sm text-neutral-500">Avg Rating</p>
            </div>
          </div>
        </div>
      )}

      {/* Form for client */}
      {isClient && (
        <div className="space-y-4">
          {!showForm ? (
            <Button onClick={() => setShowForm(true)} leftIcon={<Star className="h-4 w-4" />}>
              Write a review
            </Button>
          ) : (
            <SubmitReviewForm onSubmit={() => setShowForm(false)} />
          )}
        </div>
      )}

      {/* Filters for manager */}
      {isManager && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  statusFilter === status
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                )}
              >
                {status === 'all' ? 'All' : statusConfig[status].label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reviews list */}
      {filteredReviews.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
          <div className="h-16 w-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Quote className="h-8 w-8 text-neutral-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            {isClient ? 'No reviews yet' : 'No reviews found'}
          </h3>
          <p className="text-neutral-500 max-w-sm mx-auto">
            {isClient
              ? "You haven't submitted any reviews yet. Share your experience!"
              : 'No reviews match your current filters.'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isManager={isManager}
              onApprove={() => handleApprove(review.id)}
              onReject={() => handleReject(review.id)}
              onDelete={() => handleDelete(review.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
