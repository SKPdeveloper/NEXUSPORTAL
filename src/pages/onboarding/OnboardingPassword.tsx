import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Input } from '@/components/ui'
import { Eye, EyeOff, Check, X, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'

const passwordSchema = z
  .object({
    password: z.string().min(12, 'Minimum 12 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type PasswordFormData = z.infer<typeof passwordSchema>

// Password requirements checks
const passwordChecks = [
  { id: 'length', label: 'Minimum 12 characters', test: (p: string) => p.length >= 12 },
  { id: 'uppercase', label: 'At least one uppercase letter (A-Z)', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'number', label: 'At least one number (0-9)', test: (p: string) => /[0-9]/.test(p) },
  { id: 'special', label: 'At least one special character (!@#$%...)', test: (p: string) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(p) },
]

export function OnboardingPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const email = searchParams.get('email') || 'user@example.com'

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  })

  const password = watch('password')

  const onSubmit = async (data: PasswordFormData) => {
    setIsSubmitting(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)

    // Navigate to next step
    navigate('/onboarding/tour')
  }

  const allChecksPassed = passwordChecks.every((check) => check.test(password || ''))

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-2 w-2 rounded-full bg-brand-500" />
          <div className="h-2 w-2 rounded-full bg-neutral-300" />
          <div className="h-2 w-2 rounded-full bg-neutral-300" />
          <span className="ml-2 text-sm text-neutral-500">Step 1 of 3</span>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-neutral-200 p-8">
          {/* Icon */}
          <div className="h-14 w-14 bg-brand-100 rounded-xl flex items-center justify-center mx-auto mb-6">
            <Lock className="h-7 w-7 text-brand-600" />
          </div>

          {/* Header */}
          <h1 className="text-2xl font-bold text-neutral-900 text-center mb-2">
            Welcome to the portal
          </h1>
          <p className="text-neutral-500 text-center mb-8">
            Set a password to protect your account
          </p>

          {/* Email (read-only) */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Email
            </label>
            <div className="px-4 py-2.5 bg-neutral-100 border border-neutral-200 rounded-lg text-neutral-500">
              {email}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                New password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                  {...register('password')}
                  error={errors.password?.message}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Password requirements checklist */}
            {password && (
              <div className="bg-neutral-50 rounded-lg p-4 space-y-2">
                {passwordChecks.map((check) => {
                  const passed = check.test(password)
                  return (
                    <div key={check.id} className="flex items-center gap-2 text-sm">
                      {passed ? (
                        <Check className="h-4 w-4 text-success-500" />
                      ) : (
                        <X className="h-4 w-4 text-neutral-300" />
                      )}
                      <span className={cn(passed ? 'text-success-700' : 'text-neutral-500')}>
                        {check.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Confirm password
              </label>
              <div className="relative">
                <Input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Repeat password"
                  {...register('confirmPassword')}
                  error={errors.confirmPassword?.message}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Button */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isSubmitting}
              disabled={!allChecksPassed}
            >
              {isSubmitting ? 'Saving...' : 'Set password and continue'}
            </Button>
          </form>

          {/* Terms */}
          <p className="text-xs text-neutral-400 text-center mt-6">
            By continuing, you agree to our{' '}
            <a href="/terms" target="_blank" className="text-brand-600 hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" target="_blank" className="text-brand-600 hover:underline">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
