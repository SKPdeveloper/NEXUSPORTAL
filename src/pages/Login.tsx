import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/stores/authStore'
import { Button, Input, Badge } from '@/components/ui'
import { Eye, EyeOff, Shield, Users, User, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

const loginSchema = z.object({
  email: z.string().email("That doesn't look like a valid email address."),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

const roleConfig = {
  admin: {
    icon: Shield,
    color: 'bg-danger-100 text-danger-700',
    badgeVariant: 'danger' as const,
    label: 'Admin',
  },
  manager: {
    icon: Users,
    color: 'bg-info-100 text-info-700',
    badgeVariant: 'info' as const,
    label: 'Manager',
  },
  client: {
    icon: User,
    color: 'bg-success-100 text-success-700',
    badgeVariant: 'success' as const,
    label: 'Client',
  },
}

// Демо-користувачі для швидкого входу
const quickLoginUsers = [
  {
    email: 'admin@veltora.io',
    password: 'admin123',
    name: 'Alexander Kovalenko',
    role: 'admin' as const,
    description: 'Full system access',
  },
  {
    email: 'maria@veltora.io',
    password: 'manager123',
    name: 'Maria Peterson',
    role: 'manager' as const,
    description: 'Account manager',
  },
  {
    email: 'elena.bondar@gmail.com',
    password: 'client123',
    name: 'Elena Bondar',
    role: 'client' as const,
    description: 'Client with active project',
  },
]

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [showQuickLogin, setShowQuickLogin] = useState(true)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const performLogin = async (email: string, password: string) => {
    setServerError(null)

    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Incorrect email or password.')
    }
  }

  const onSubmit = async (data: LoginFormData) => {
    await performLogin(data.email, data.password)
  }

  const handleQuickLogin = async (email: string, password: string) => {
    setValue('email', email)
    setValue('password', password)
    await performLogin(email, password)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-neutral-50 via-white to-brand-50/30 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-brand-100/40 to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-brand-50/50 to-transparent rounded-full blur-3xl" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="h-12 w-12 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all duration-300">
              <span className="text-white font-bold text-xl">V</span>
            </div>
            <span className="text-2xl font-bold text-neutral-900">
              Veltora
            </span>
          </Link>
        </div>

        {/* Form card */}
        <div className="bg-white/90 backdrop-blur-sm border border-neutral-200/80 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-shadow duration-500">
          <h1 className="text-2xl font-bold text-neutral-900 text-center mb-2">
            Sign in to your account
          </h1>
          <p className="text-neutral-500 text-center mb-8">
            Access your dashboard, tickets, and documents.
          </p>

          {serverError && (
            <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg text-sm text-danger-700">
              {serverError}{' '}
              <Link to="/forgot-password" className="font-medium underline">
                Forgotten your password?
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                error={errors.password?.message}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-neutral-400 hover:text-neutral-600"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
                {...register('password')}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                  {...register('rememberMe')}
                />
                <span className="text-sm text-neutral-600">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full">
              Sign in
            </Button>
          </form>
        </div>

        {/* Quick Login Section */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setShowQuickLogin(!showQuickLogin)}
            className="w-full flex items-center justify-center gap-2 text-sm text-neutral-500 hover:text-brand-600 transition-colors py-2 group"
          >
            {showQuickLogin ? (
              <ChevronUp className="h-4 w-4 group-hover:scale-110 transition-transform" />
            ) : (
              <ChevronDown className="h-4 w-4 group-hover:scale-110 transition-transform" />
            )}
            Quick Login (Demo)
          </button>

          {showQuickLogin && (
            <div className="mt-3 bg-white/90 backdrop-blur-sm border border-neutral-200/80 rounded-2xl p-4 shadow-lg animate-slide-down">
              <p className="text-xs text-neutral-400 text-center mb-4">
                Click to auto-login
              </p>

              <div className="space-y-2">
                {quickLoginUsers.map((user) => {
                  const config = roleConfig[user.role]
                  const Icon = config.icon

                  return (
                    <button
                      key={user.email}
                      type="button"
                      onClick={() => handleQuickLogin(user.email, user.password)}
                      className={cn(
                        'w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left',
                        'border-neutral-100 hover:border-brand-300 hover:bg-brand-50',
                        'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2'
                      )}
                    >
                      {/* Avatar */}
                      <div
                        className={cn(
                          'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
                          config.color
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-neutral-900">
                            {user.name}
                          </span>
                          <Badge variant={config.badgeVariant} size="sm">
                            {config.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-neutral-500 truncate">
                          {user.description}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>

              <p className="text-[10px] text-neutral-400 text-center mt-4">
                Password for all: client123 / manager123 / admin123
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-neutral-500">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-brand-600 hover:text-brand-700"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  )
}
