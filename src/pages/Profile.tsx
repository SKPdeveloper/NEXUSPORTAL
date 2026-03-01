import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/uiStore'
import { cn, getInitials } from '@/lib/utils'
import { Button, Input, Textarea, Avatar, Modal, ParallaxHero, heroBackgrounds } from '@/components/ui'
import {
  User,
  Shield,
  Bell,
  Lock,
  Smartphone,
  Download,
  Trash2,
  Check,
  X,
  Eye,
  EyeOff,
  Sparkles,
  Camera,
  Mail,
  Briefcase,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
} from 'lucide-react'

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
  displayName: z.string().min(1, 'Display name is required.'),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
  bio: z.string().max(500, 'Bio must be less than 500 characters.').optional(),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z
      .string()
      .min(12, 'Minimum 12 characters')
      .regex(/[A-Z]/, 'At least one uppercase letter')
      .regex(/[0-9]/, 'At least one digit')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'At least one special character'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

const tabs = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy', icon: Lock },
]

export function ProfilePage() {
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState('personal')

  return (
    <div className="space-y-6">
      {/* Hero Header with Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.profile}
        overlayGradient="from-indigo-600/90 via-blue-700/85 to-cyan-800/90"
        className="rounded-2xl"
        minHeight="auto"
      >
        <div className="p-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {/* Avatar Section */}
            <div className="relative group">
              <div className="h-24 w-24 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-bold border-2 border-white/30">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.displayName} className="h-full w-full rounded-2xl object-cover" />
                ) : (
                  getInitials(user?.displayName || 'User')
                )}
              </div>
              <button className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-5 w-5 text-blue-200" />
                <span className="text-blue-200 text-sm font-medium">
                  My Profile
                </span>
              </div>
              <h1 className="text-3xl font-bold mb-1">{user?.displayName || 'User'}</h1>
              <div className="flex flex-wrap items-center gap-4 text-blue-100">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4" />
                  {user?.email}
                </span>
                {user?.jobTitle && (
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4" />
                    {user.jobTitle}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </ParallaxHero>

      {/* Tab Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-5 py-3 rounded-xl font-medium whitespace-nowrap transition-all border-2',
                isActive
                  ? 'bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-500/25'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:border-indigo-300 hover:bg-indigo-50'
              )}
            >
              <tab.icon className="h-5 w-5" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      <div className="max-w-3xl">
        {activeTab === 'personal' && <PersonalInfoTab />}
        {activeTab === 'security' && <SecurityTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
        {activeTab === 'privacy' && <PrivacyTab />}
      </div>
    </div>
  )
}

function PersonalInfoTab() {
  const { user, setUser } = useAuthStore()
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string>(user?.avatar || '')
  const [showAvatarModal, setShowAvatarModal] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Track if avatar has changed from original
  const avatarChanged = avatarUrl !== (user?.avatar || '')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      displayName: user?.displayName || '',
      phone: user?.phone || '',
      jobTitle: user?.jobTitle || '',
      bio: user?.bio || '',
    },
  })

  // Check if anything has changed (form fields OR avatar)
  const hasChanges = isDirty || avatarChanged

  const onSubmit = async (data: ProfileFormData) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      if (user) {
        setUser({ ...user, ...data, avatar: avatarUrl || undefined })
      }
      toast.success('Profile updated.')
    } catch {
      toast.error('Failed to update profile.')
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File is too large. Maximum 5 MB.')
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setAvatarUrl(result)
        setSelectedAvatar(null)
        // Immediately update user avatar so it shows in header
        if (user) {
          setUser({ ...user, avatar: result })
        }
        toast.success('Photo uploaded!')
      }
      reader.readAsDataURL(file)
    }
    setShowAvatarModal(false)
  }

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      const newUrl = urlInput.trim()
      setAvatarUrl(newUrl)
      setSelectedAvatar(null)
      setUrlInput('')
      setShowAvatarModal(false)
      // Immediately update user avatar so it shows in header
      if (user) {
        setUser({ ...user, avatar: newUrl })
      }
      toast.success('Photo updated!')
    }
  }

  const handleColorSelect = (color: string) => {
    setSelectedAvatar(color)
    setAvatarUrl('')
  }

  const avatarColors = [
    'bg-gradient-to-br from-red-500 to-rose-600',
    'bg-gradient-to-br from-orange-500 to-amber-600',
    'bg-gradient-to-br from-emerald-500 to-teal-600',
    'bg-gradient-to-br from-blue-500 to-indigo-600',
    'bg-gradient-to-br from-purple-500 to-fuchsia-600',
    'bg-gradient-to-br from-pink-500 to-rose-600',
  ]

  return (
    <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-neutral-900 mb-6">
        Personal Information
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Avatar section */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-3">
            Avatar
          </label>
          <div className="flex items-center gap-4">
            <div className="relative group">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="h-20 w-20 rounded-xl object-cover shadow-md"
                />
              ) : selectedAvatar ? (
                <div
                  className={cn(
                    'h-20 w-20 rounded-xl flex items-center justify-center text-white text-2xl font-semibold shadow-md',
                    selectedAvatar
                  )}
                >
                  {getInitials(user?.displayName || 'User')}
                </div>
              ) : (
                <Avatar
                  src={user?.avatar}
                  name={user?.displayName || 'User'}
                  size="xl"
                />
              )}
              <button
                type="button"
                onClick={() => setShowAvatarModal(true)}
                className="absolute inset-0 rounded-xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                <Camera className="h-6 w-6 text-white" />
              </button>
            </div>
            <div>
              <div className="flex gap-2 mb-2">
                {avatarColors.map((color, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleColorSelect(color)}
                    className={cn(
                      'h-8 w-8 rounded-lg transition-transform hover:scale-110',
                      color,
                      selectedAvatar === color && 'ring-2 ring-offset-2 ring-indigo-500'
                    )}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAvatarModal(true)}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                >
                  <Upload className="h-3 w-3" />
                  Upload photo
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Avatar Upload Modal */}
        <Modal
          open={showAvatarModal}
          onOpenChange={setShowAvatarModal}
          title="Change profile photo"
        >
          <div className="space-y-6">
            {/* Upload from file */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Upload from computer
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-3 p-6 border-2 border-dashed border-neutral-300 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
              >
                <div className="h-12 w-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <Upload className="h-6 w-6 text-indigo-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-neutral-900">Click to select a file</p>
                  <p className="text-sm text-neutral-500">PNG, JPG, GIF up to 5 MB</p>
                </div>
              </button>
            </div>

            {/* URL input */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Or paste image URL
              </label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full pl-10 pr-4 py-2.5 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <Button type="button" onClick={handleUrlSubmit} disabled={!urlInput.trim()}>
                  Apply
                </Button>
              </div>
            </div>

            {/* Preview */}
            {(avatarUrl || urlInput) && (
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Preview
                </label>
                <div className="flex justify-center">
                  <img
                    src={urlInput || avatarUrl}
                    alt="Preview"
                    className="h-32 w-32 rounded-xl object-cover shadow-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/128?text=Error'
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
              <Button variant="ghost" onClick={() => setShowAvatarModal(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Modal>

        <div className="grid md:grid-cols-2 gap-6">
          <Input
            label="First Name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last Name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Display Name"
          helper="This is how your name will appear in the portal."
          error={errors.displayName?.message}
          {...register('displayName')}
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="+1 XXX XXX XXXX"
          helper="Used only for urgent account-related contact."
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Input
          label="Job Title"
          placeholder="e.g. Product Manager"
          error={errors.jobTitle?.message}
          {...register('jobTitle')}
        />

        <Textarea
          label="Bio"
          placeholder="A few words about yourself..."
          charCount
          maxLength={500}
          error={errors.bio?.message}
          {...register('bio')}
        />

        <div className="flex justify-end pt-4 border-t border-neutral-200">
          <Button type="submit" loading={isSubmitting} disabled={!hasChanges}>
            Save changes
          </Button>
        </div>
      </form>
    </div>
  )
}

function SecurityTab() {
  const { user } = useAuthStore()
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [mfaEnabled, setMfaEnabled] = useState(user?.mfaEnabled || false)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  const newPassword = watch('newPassword', '')

  const onSubmit = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      toast.success('Password changed. You remain logged in.')
      reset()
    } catch {
      toast.error('Failed to change password.')
    }
  }

  const passwordRequirements = [
    { met: newPassword.length >= 12, text: 'Minimum 12 characters' },
    { met: /[A-Z]/.test(newPassword), text: 'At least one uppercase letter (A-Z)' },
    { met: /[0-9]/.test(newPassword), text: 'At least one digit (0-9)' },
    {
      met: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
      text: 'At least one special character (!@#$%...)',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Email */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-neutral-900 mb-4">
          Email Address
        </h2>
        <div className="flex items-center gap-4">
          <Input
            value={user?.email || ''}
            disabled
            className="bg-neutral-50 text-neutral-500"
          />
        </div>
        <p className="mt-2 text-sm text-neutral-500">
          Contact support to change your email address.
        </p>
      </div>

      {/* Password */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-neutral-900 mb-4">
          Change Password
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Current Password"
            type={showCurrentPassword ? 'text' : 'password'}
            error={errors.currentPassword?.message}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="text-neutral-400 hover:text-neutral-600"
              >
                {showCurrentPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
            {...register('currentPassword')}
          />

          <Input
            label="New Password"
            type={showNewPassword ? 'text' : 'password'}
            error={errors.newPassword?.message}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="text-neutral-400 hover:text-neutral-600"
              >
                {showNewPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
            {...register('newPassword')}
          />

          {newPassword && (
            <ul className="space-y-1 p-3 bg-neutral-50 rounded-xl">
              {passwordRequirements.map((req, i) => (
                <li
                  key={i}
                  className={cn(
                    'flex items-center gap-2 text-sm',
                    req.met ? 'text-success-600' : 'text-neutral-500'
                  )}
                >
                  {req.met ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                  {req.text}
                </li>
              ))}
            </ul>
          )}

          <Input
            label="Confirm New Password"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div className="flex justify-end pt-4 border-t border-neutral-200">
            <Button type="submit" loading={isSubmitting}>
              Change password
            </Button>
          </div>
        </form>
      </div>

      {/* Two-factor auth */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Smartphone className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">
                Two-Factor Authentication
              </h2>
              <p className="text-sm text-neutral-500">
                {mfaEnabled
                  ? 'Your account is protected with 2FA.'
                  : 'Add an extra layer of security.'}
              </p>
            </div>
          </div>
          <Button
            variant={mfaEnabled ? 'outline' : 'primary'}
            onClick={() => setMfaEnabled(!mfaEnabled)}
          >
            {mfaEnabled ? 'Disable' : 'Enable'}
          </Button>
        </div>
      </div>
    </div>
  )
}

function NotificationsTab() {
  const [settings, setSettings] = useState({
    ticketUpdate: { portal: true, email: true },
    ticketResolved: { portal: true, email: true },
    documentShared: { portal: true, email: true },
    projectStatus: { portal: true, email: false },
    announcement: { portal: false, email: false },
  })

  const toggleSetting = (
    key: keyof typeof settings,
    channel: 'portal' | 'email'
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [channel]: !prev[key][channel],
      },
    }))
    toast.success('Settings saved.')
  }

  const rows = [
    { key: 'ticketUpdate' as const, label: 'Ticket update' },
    { key: 'ticketResolved' as const, label: 'Ticket resolved' },
    { key: 'documentShared' as const, label: 'New document' },
    { key: 'projectStatus' as const, label: 'Project status change' },
    { key: 'announcement' as const, label: 'New announcement' },
  ]

  return (
    <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-neutral-900 mb-6">
        Notification Settings
      </h2>

      <table className="w-full">
        <thead>
          <tr className="text-sm text-neutral-500 border-b border-neutral-200">
            <th className="text-left font-medium pb-4">Event Type</th>
            <th className="text-center font-medium pb-4 w-24">In Portal</th>
            <th className="text-center font-medium pb-4 w-24">Email</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((row) => (
            <tr key={row.key} className="hover:bg-neutral-50 transition-colors">
              <td className="py-4 text-neutral-700 font-medium">{row.label}</td>
              <td className="py-4 text-center">
                <ToggleSwitch
                  checked={settings[row.key].portal}
                  onChange={() => toggleSetting(row.key, 'portal')}
                />
              </td>
              <td className="py-4 text-center">
                <ToggleSwitch
                  checked={settings[row.key].email}
                  onChange={() => toggleSetting(row.key, 'email')}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PrivacyTab() {
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDownloadData = async () => {
    toast.info('Data export will be sent to your email within 5 minutes.')
  }

  const handleDeleteAccount = async () => {
    setIsDeleting(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsDeleting(false)
    toast.error('Account deletion is not available in demo mode.')
    setShowDeleteConfirm(false)
  }

  return (
    <div className="space-y-6">
      {/* Download data */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <Download className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-900 mb-1">
                Download My Data
              </h2>
              <p className="text-sm text-neutral-500">
                Export all your data in JSON format. You will receive an email with a link.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleDownloadData}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Download
          </Button>
        </div>
      </div>

      {/* Delete account */}
      <div className="bg-white border-2 border-danger-200 rounded-2xl p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-gradient-to-br from-danger-500 to-red-600 rounded-xl flex items-center justify-center">
              <Trash2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-danger-600 mb-1">
                Delete Account
              </h2>
              <p className="text-sm text-neutral-500">
                Permanently delete your account and all associated data.
              </p>
            </div>
          </div>
          <Button
            variant="danger"
            onClick={() => setShowDeleteConfirm(true)}
            leftIcon={<Trash2 className="h-4 w-4" />}
          >
            Delete Account
          </Button>
        </div>

        {showDeleteConfirm && (
          <div className="mt-6 p-4 bg-danger-50 rounded-xl border border-danger-200">
            <p className="text-sm text-danger-700 mb-4">
              This will permanently delete your account and all data, including tickets,
              documents, and activity history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <Button
                variant="danger"
                onClick={handleDeleteAccount}
                loading={isDeleting}
              >
                Delete My Account
              </Button>
              <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
                Keep Account
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
        checked ? 'bg-indigo-500' : 'bg-neutral-200'
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      />
    </button>
  )
}
