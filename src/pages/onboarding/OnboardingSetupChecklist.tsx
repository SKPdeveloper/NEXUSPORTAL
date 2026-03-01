import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import {
  UserPlus,
  Upload,
  Ticket,
  User,
  Check,
  ArrowRight,
  Sparkles,
} from 'lucide-react'

interface ChecklistItem {
  id: string
  title: string
  description: string
  icon: React.ElementType
  href: string
  completed: boolean
}

export function OnboardingSetupChecklistPage() {
  const navigate = useNavigate()

  const [items, setItems] = useState<ChecklistItem[]>([
    {
      id: 'invite',
      title: 'Invite your first client',
      description: 'Send an invitation to a client for portal access',
      icon: UserPlus,
      href: '/clients/invite',
      completed: false,
    },
    {
      id: 'upload',
      title: 'Upload a document',
      description: 'Add a file for a client — contract, report, or other document',
      icon: Upload,
      href: '/documents',
      completed: false,
    },
    {
      id: 'tickets',
      title: 'Explore the ticket queue',
      description: 'See how working with client requests looks like',
      icon: Ticket,
      href: '/tickets',
      completed: false,
    },
    {
      id: 'profile',
      title: 'Set up your profile',
      description: 'Add a photo and information about yourself',
      icon: User,
      href: '/profile',
      completed: false,
    },
  ])

  const completedCount = items.filter((item) => item.completed).length
  const allCompleted = completedCount === items.length

  const handleItemClick = (item: ChecklistItem) => {
    // Mark as completed and navigate
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, completed: true } : i))
    )
    navigate(item.href)
  }

  const handleSkip = () => {
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-2 w-2 rounded-full bg-brand-500" />
          <div className="h-2 w-2 rounded-full bg-brand-500" />
          <div className="h-2 w-2 rounded-full bg-brand-500" />
          <span className="ml-2 text-sm text-neutral-500">Step 3 of 3</span>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-neutral-200 p-8">
          {/* Icon */}
          <div className="h-14 w-14 bg-brand-100 rounded-xl flex items-center justify-center mx-auto mb-6">
            <Sparkles className="h-7 w-7 text-brand-600" />
          </div>

          {/* Header */}
          <h1 className="text-2xl font-bold text-neutral-900 text-center mb-2">
            Set up your workspace
          </h1>
          <p className="text-neutral-500 text-center mb-6">
            Complete these steps to get the most out of the portal
          </p>

          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-neutral-600">Progress</span>
              <span className="font-medium text-neutral-900">
                {completedCount} of {items.length}
              </span>
            </div>
            <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full transition-all duration-500"
                style={{ width: `${(completedCount / items.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Checklist */}
          <div className="space-y-3 mb-8">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={cn(
                    'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
                    item.completed
                      ? 'border-success-200 bg-success-50'
                      : 'border-neutral-200 hover:border-brand-300 hover:bg-brand-50'
                  )}
                >
                  {/* Status icon */}
                  <div
                    className={cn(
                      'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
                      item.completed
                        ? 'bg-success-100'
                        : 'bg-neutral-100'
                    )}
                  >
                    {item.completed ? (
                      <Check className="h-5 w-5 text-success-600" />
                    ) : (
                      <Icon className="h-5 w-5 text-neutral-500" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        'font-medium',
                        item.completed
                          ? 'text-success-700 line-through'
                          : 'text-neutral-900'
                      )}
                    >
                      {item.title}
                    </p>
                    <p
                      className={cn(
                        'text-sm',
                        item.completed ? 'text-success-600' : 'text-neutral-500'
                      )}
                    >
                      {item.description}
                    </p>
                  </div>

                  {/* Arrow */}
                  {!item.completed && (
                    <ArrowRight className="h-5 w-5 text-neutral-300" />
                  )}
                </button>
              )
            })}
          </div>

          {/* Buttons */}
          {allCompleted ? (
            <Button
              className="w-full"
              size="lg"
              onClick={() => navigate('/dashboard')}
            >
              Done! Go to dashboard
            </Button>
          ) : (
            <Button
              variant="ghost"
              className="w-full"
              onClick={handleSkip}
            >
              I know what to do, skip
            </Button>
          )}
        </div>

        {/* Hint */}
        <p className="text-sm text-neutral-400 text-center mt-4">
          This checklist is available in the menu for 30 days
        </p>
      </div>
    </div>
  )
}
