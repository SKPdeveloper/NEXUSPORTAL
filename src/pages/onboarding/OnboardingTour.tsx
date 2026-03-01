import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import {
  Ticket,
  FileText,
  Zap,
  ArrowRight,
  X,
  LayoutDashboard,
} from 'lucide-react'

interface CoachmarkProps {
  step: number
  currentStep: number
  title: string
  description: string
  position: 'top' | 'bottom' | 'left' | 'right'
  onNext: () => void
  onSkip: () => void
  isLast?: boolean
}

function Coachmark({
  step,
  currentStep,
  title,
  description,
  position,
  onNext,
  onSkip,
  isLast,
}: CoachmarkProps) {
  if (step !== currentStep) return null

  const positionClasses = {
    top: 'bottom-full mb-3 left-1/2 -translate-x-1/2',
    bottom: 'top-full mt-3 left-1/2 -translate-x-1/2',
    left: 'right-full mr-3 top-1/2 -translate-y-1/2',
    right: 'left-full ml-3 top-1/2 -translate-y-1/2',
  }

  const arrowClasses = {
    top: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-l-transparent border-r-transparent border-b-transparent border-t-white',
    bottom: 'top-0 left-1/2 -translate-x-1/2 -translate-y-full border-l-transparent border-r-transparent border-t-transparent border-b-white',
    left: 'right-0 top-1/2 -translate-y-1/2 translate-x-full border-t-transparent border-b-transparent border-r-transparent border-l-white',
    right: 'left-0 top-1/2 -translate-y-1/2 -translate-x-full border-t-transparent border-b-transparent border-l-transparent border-r-white',
  }

  return (
    <div
      className={cn(
        'absolute z-50 w-72 bg-white rounded-xl shadow-2xl border border-neutral-200 p-4 animate-fade-in',
        positionClasses[position]
      )}
    >
      {/* Arrow */}
      <div
        className={cn(
          'absolute w-0 h-0 border-8',
          arrowClasses[position]
        )}
      />

      <h3 className="font-semibold text-neutral-900 mb-1">{title}</h3>
      <p className="text-sm text-neutral-600 mb-4">{description}</p>

      <div className="flex items-center justify-between">
        <button
          onClick={onSkip}
          className="text-sm text-neutral-400 hover:text-neutral-600"
        >
          Skip tour
        </button>
        <Button size="sm" onClick={onNext} rightIcon={<ArrowRight className="h-4 w-4" />}>
          {isLast ? 'Finish' : 'Next'}
        </Button>
      </div>
    </div>
  )
}

export function OnboardingTourPage() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    } else {
      // Complete tour, navigate to profile
      navigate('/onboarding/profile')
    }
  }

  const handleSkip = () => {
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40 z-40" />

      {/* Progress */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
        <div className="h-2 w-2 rounded-full bg-brand-500" />
        <div className="h-2 w-2 rounded-full bg-brand-500" />
        <div className="h-2 w-2 rounded-full bg-neutral-300" />
        <span className="ml-2 text-sm text-neutral-600">Step 2 of 3</span>
      </div>

      {/* Skip button */}
      <button
        onClick={handleSkip}
        className="fixed top-4 right-4 z-50 flex items-center gap-2 text-white/80 hover:text-white transition-colors"
      >
        <span className="text-sm">Skip tour</span>
        <X className="h-5 w-5" />
      </button>

      {/* Dashboard simulation with highlighted elements */}
      <div className="relative z-45 pt-20 px-8">
        {/* Sidebar (simulation) */}
        <div className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-neutral-200 pt-20">
          <div className="p-4 space-y-2">
            {/* Dashboard item */}
            <div className="relative">
              <div
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg',
                  'bg-neutral-100 text-neutral-600'
                )}
              >
                <LayoutDashboard className="h-5 w-5" />
                <span>Dashboard</span>
              </div>
            </div>

            {/* Tickets item - Step 1 */}
            <div className="relative">
              <div
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                  currentStep === 1
                    ? 'bg-brand-100 text-brand-700 ring-2 ring-brand-500 ring-offset-2'
                    : 'text-neutral-600 hover:bg-neutral-50'
                )}
              >
                <Ticket className="h-5 w-5" />
                <span>Tickets</span>
              </div>
              <Coachmark
                step={1}
                currentStep={currentStep}
                title="Your support requests"
                description="Create a ticket when you need help. We respond within 3 hours on business days."
                position="right"
                onNext={handleNext}
                onSkip={handleSkip}
              />
            </div>

            {/* Documents item - Step 2 */}
            <div className="relative">
              <div
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                  currentStep === 2
                    ? 'bg-brand-100 text-brand-700 ring-2 ring-brand-500 ring-offset-2'
                    : 'text-neutral-600 hover:bg-neutral-50'
                )}
              >
                <FileText className="h-5 w-5" />
                <span>Documents</span>
              </div>
              <Coachmark
                step={2}
                currentStep={currentStep}
                title="Files shared with you"
                description="Contracts, reports, and other documents from your manager will appear here."
                position="right"
                onNext={handleNext}
                onSkip={handleSkip}
              />
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="ml-64 p-8">
          {/* Quick Actions - Step 3 */}
          <div className="relative inline-block">
            <div
              className={cn(
                'bg-white rounded-xl border border-neutral-200 p-6 transition-all',
                currentStep === 3 && 'ring-2 ring-brand-500 ring-offset-2'
              )}
            >
              <h3 className="font-semibold text-neutral-900 mb-4">Quick actions</h3>
              <div className="flex gap-3">
                <Button leftIcon={<Zap className="h-4 w-4" />}>
                  New ticket
                </Button>
                <Button variant="outline">
                  View documents
                </Button>
              </div>
            </div>
            <Coachmark
              step={3}
              currentStep={currentStep}
              title="Start here"
              description="These buttons are the quickest way to common actions."
              position="bottom"
              onNext={handleNext}
              onSkip={handleSkip}
              isLast
            />
          </div>

          {/* Placeholder for other dashboard content */}
          <div className="grid grid-cols-2 gap-6 mt-6">
            <div className="bg-white/50 rounded-xl h-48 border border-neutral-200/50" />
            <div className="bg-white/50 rounded-xl h-48 border border-neutral-200/50" />
            <div className="bg-white/50 rounded-xl h-48 border border-neutral-200/50" />
            <div className="bg-white/50 rounded-xl h-48 border border-neutral-200/50" />
          </div>
        </div>
      </div>

      {/* Progress indicator at bottom */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg">
          {[1, 2, 3].map((step) => (
            <button
              key={step}
              onClick={() => setCurrentStep(step)}
              className={cn(
                'h-2.5 w-2.5 rounded-full transition-all',
                step === currentStep
                  ? 'bg-brand-500 w-8'
                  : step < currentStep
                    ? 'bg-brand-300'
                    : 'bg-neutral-300'
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
