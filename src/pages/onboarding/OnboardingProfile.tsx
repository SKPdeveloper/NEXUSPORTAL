import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Input } from '@/components/ui'
import { cn } from '@/lib/utils'
import { User, Phone, Briefcase, Camera, Check } from 'lucide-react'

const profileSchema = z.object({
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

// Avatar colors
const avatarColors = [
  'bg-brand-500',
  'bg-info-500',
  'bg-success-500',
  'bg-warning-500',
  'bg-danger-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-indigo-500',
]

export function OnboardingProfilePage() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedColor, setSelectedColor] = useState(0)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  // Demo user data
  const userName = 'John Doe'
  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      phone: '',
      jobTitle: '',
    },
  })

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const onSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)

    // Navigate to dashboard
    navigate('/dashboard')
  }

  const handleSkip = () => {
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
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
            <User className="h-7 w-7 text-brand-600" />
          </div>

          {/* Header */}
          <h1 className="text-2xl font-bold text-neutral-900 text-center mb-2">
            Almost there — help us know you
          </h1>
          <p className="text-neutral-500 text-center mb-8">
            This takes 30 seconds and improves your experience
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Avatar */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-3">
                Avatar
              </label>

              <div className="flex items-center gap-4">
                {/* Avatar preview */}
                <div className="relative">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar preview"
                      className="h-20 w-20 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className={cn(
                        'h-20 w-20 rounded-full flex items-center justify-center text-white text-2xl font-bold',
                        avatarColors[selectedColor]
                      )}
                    >
                      {initials}
                    </div>
                  )}

                  {/* Upload button */}
                  <label className="absolute -bottom-1 -right-1 h-8 w-8 bg-white border border-neutral-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-neutral-50 transition-colors shadow-sm">
                    <Camera className="h-4 w-4 text-neutral-600" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Color picker */}
                {!avatarPreview && (
                  <div className="flex-1">
                    <p className="text-sm text-neutral-500 mb-2">Or choose a color</p>
                    <div className="flex flex-wrap gap-2">
                      {avatarColors.map((color, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setSelectedColor(index)}
                          className={cn(
                            'h-8 w-8 rounded-full flex items-center justify-center transition-transform',
                            color,
                            selectedColor === index && 'ring-2 ring-offset-2 ring-brand-500 scale-110'
                          )}
                        >
                          {selectedColor === index && (
                            <Check className="h-4 w-4 text-white" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Phone number
                <span className="text-neutral-400 font-normal ml-1">(optional)</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                <Input
                  type="tel"
                  placeholder="+1 555 123 4567"
                  className="pl-10"
                  {...register('phone')}
                />
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Only used if we need to contact you urgently
              </p>
            </div>

            {/* Job title */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Job title
                <span className="text-neutral-400 font-normal ml-1">(optional)</span>
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                <Input
                  type="text"
                  placeholder="e.g. Product Manager"
                  className="pl-10"
                  {...register('jobTitle')}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-3 pt-2">
              <Button
                type="submit"
                className="w-full"
                size="lg"
                loading={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save and go to dashboard'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={handleSkip}
              >
                Skip
              </Button>
            </div>
          </form>
        </div>

        {/* Hint */}
        <p className="text-sm text-neutral-400 text-center mt-4">
          You can always update this information in profile settings
        </p>
      </div>
    </div>
  )
}
