import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/uiStore'
import { Button, Badge, Select } from '@/components/ui'
import {
  Globe,
  Bell,
  Palette,
  Lock,
  Keyboard,
  Monitor,
  Moon,
  Sun,
  Laptop,
  Check,
  ChevronRight,
  Mail,
  Smartphone,
  Download,
  Trash2,
  Sparkles,
  Settings,
  Zap,
} from 'lucide-react'

type Theme = 'light' | 'dark' | 'system'
type Language = 'en' | 'uk' | 'de' | 'fr'

interface SettingsSection {
  id: string
  label: string
  icon: React.ElementType
  description: string
  color: string
}

const sections: SettingsSection[] = [
  { id: 'appearance', label: 'Appearance', icon: Palette, description: 'Theme, colors, and display', color: 'from-pink-500 to-rose-600' },
  { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Email and push notifications', color: 'from-amber-500 to-orange-600' },
  { id: 'language', label: 'Language & Region', icon: Globe, description: 'Language, timezone, date format', color: 'from-emerald-500 to-teal-600' },
  { id: 'privacy', label: 'Privacy & Security', icon: Lock, description: 'Data, sessions, and access', color: 'from-blue-500 to-indigo-600' },
  { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: Keyboard, description: 'Quick actions and navigation', color: 'from-purple-500 to-fuchsia-600' },
]

const shortcuts = [
  { keys: ['⌘', 'K'], action: 'Open command palette' },
  { keys: ['G', 'D'], action: 'Go to Dashboard' },
  { keys: ['G', 'T'], action: 'Go to Tickets' },
  { keys: ['G', 'N'], action: 'New Ticket' },
  { keys: ['G', 'O'], action: 'Go to Documents' },
  { keys: ['G', 'P'], action: 'Go to Projects' },
  { keys: ['?'], action: 'Show keyboard shortcuts' },
  { keys: ['Esc'], action: 'Close dialogs' },
]

const activeSessions = [
  { id: '1', device: 'Chrome on Windows', location: 'New York, USA', lastActive: 'Now', current: true },
  { id: '2', device: 'Safari on iPhone', location: 'New York, USA', lastActive: '2 hours ago', current: false },
  { id: '3', device: 'Firefox on macOS', location: 'Los Angeles, USA', lastActive: '3 days ago', current: false },
]

export function SettingsPage() {
  const { user } = useAuthStore()
  const [activeSection, setActiveSection] = useState('appearance')
  const [theme, setTheme] = useState<Theme>('system')
  const [language, setLanguage] = useState<Language>('en')
  const [timezone, setTimezone] = useState('America/New_York')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    toast.success('Settings saved.')
    setIsSaving(false)
  }

  const handleRevokeSession = (sessionId: string) => {
    toast.success('Session terminated.')
  }

  const handleRevokeAllSessions = () => {
    toast.success('All other sessions terminated.')
  }

  const activeSettings = sections.find(s => s.id === activeSection)

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-700 via-slate-800 to-zinc-900 rounded-2xl p-8 text-white">
        <div className="absolute inset-0 bg-grid-white/5" />
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-slate-600/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-slate-500/20 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-slate-400" />
              <span className="text-slate-400 text-sm font-medium">
                Personalization
              </span>
            </div>
            <h1 className="text-3xl font-bold mb-2">Settings</h1>
            <p className="text-slate-400 max-w-md">
              Manage your account settings and personalization
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-gradient-to-br from-slate-600 to-slate-700 rounded-xl flex items-center justify-center">
              <Settings className="h-6 w-6 text-slate-300" />
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="relative grid grid-cols-3 gap-4 mt-8">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-2">
              <Monitor className="h-5 w-5 text-slate-400" />
              <p className="text-lg font-bold">3</p>
            </div>
            <p className="text-slate-400 text-sm">Active sessions</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-400" />
              <p className="text-lg font-bold">8</p>
            </div>
            <p className="text-slate-400 text-sm">Keyboard shortcuts</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-400" />
              <p className="text-lg font-bold">EN</p>
            </div>
            <p className="text-slate-400 text-sm">Language</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar navigation */}
        <div className="lg:col-span-1">
          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-4 rounded-xl text-left transition-all',
                  activeSection === section.id
                    ? 'bg-white border-2 border-neutral-200 shadow-lg'
                    : 'hover:bg-neutral-50'
                )}
              >
                <div className={cn(
                  'h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br',
                  section.color
                )}>
                  <section.icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'font-semibold',
                    activeSection === section.id ? 'text-neutral-900' : 'text-neutral-700'
                  )}>{section.label}</p>
                  <p className="text-xs text-neutral-500 truncate">{section.description}</p>
                </div>
                <ChevronRight className={cn(
                  'h-4 w-4 text-neutral-300 transition-transform',
                  activeSection === section.id && 'text-neutral-500 rotate-90'
                )} />
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* Appearance */}
          {activeSection === 'appearance' && (
            <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br', sections[0].color)}>
                  <Palette className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">Appearance</h2>
                  <p className="text-sm text-neutral-500">Customize how the portal looks</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-3">
                  Theme
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'system', label: 'System', icon: Laptop },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setTheme(option.value as Theme)}
                      className={cn(
                        'flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition-all',
                        theme === option.value
                          ? 'border-pink-500 bg-pink-50'
                          : 'border-neutral-200 hover:border-neutral-300'
                      )}
                    >
                      <div className={cn(
                        'h-12 w-12 rounded-xl flex items-center justify-center',
                        theme === option.value ? 'bg-pink-100' : 'bg-neutral-100'
                      )}>
                        <option.icon className={cn(
                          'h-6 w-6',
                          theme === option.value ? 'text-pink-600' : 'text-neutral-400'
                        )} />
                      </div>
                      <span className={cn(
                        'text-sm font-medium',
                        theme === option.value ? 'text-pink-700' : 'text-neutral-700'
                      )}>
                        {option.label}
                      </span>
                      {theme === option.value && (
                        <Check className="h-5 w-5 text-pink-500" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-3">
                  Accent color
                </label>
                <div className="flex gap-3">
                  {[
                    { color: '#ff5d3a', name: 'Veltora' },
                    { color: '#3b82f6', name: 'Blue' },
                    { color: '#10b981', name: 'Green' },
                    { color: '#8b5cf6', name: 'Purple' },
                    { color: '#f59e0b', name: 'Amber' },
                    { color: '#ec4899', name: 'Pink' },
                  ].map((item) => (
                    <button
                      key={item.color}
                      className="h-10 w-10 rounded-xl border-2 border-white shadow-md ring-2 ring-transparent hover:ring-neutral-300 hover:scale-110 transition-all"
                      style={{ backgroundColor: item.color }}
                      title={item.name}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-neutral-200">
                <Button onClick={handleSave} loading={isSaving}>
                  Save changes
                </Button>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeSection === 'notifications' && (
            <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br', sections[1].color)}>
                  <Bell className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">Notifications</h2>
                  <p className="text-sm text-neutral-500">Choose how you want to receive notifications</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                      <Mail className="h-5 w-5 text-neutral-400" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">Email notifications</p>
                      <p className="text-sm text-neutral-500">Receive updates via email</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setEmailNotifications(!emailNotifications)}
                    className={cn(
                      'relative h-7 w-12 rounded-full transition-colors',
                      emailNotifications ? 'bg-amber-500' : 'bg-neutral-300'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform',
                        emailNotifications && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                      <Smartphone className="h-5 w-5 text-neutral-400" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">Push notifications</p>
                      <p className="text-sm text-neutral-500">Receive browser notifications</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPushNotifications(!pushNotifications)}
                    className={cn(
                      'relative h-7 w-12 rounded-full transition-colors',
                      pushNotifications ? 'bg-amber-500' : 'bg-neutral-300'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform',
                        pushNotifications && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-neutral-700 mb-3">Notification types</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Ticket updates', email: true, push: false },
                    { label: 'New documents', email: true, push: true },
                    { label: 'Project status changes', email: false, push: false },
                    { label: 'Announcements', email: true, push: false },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between py-3 border-b border-neutral-100 last:border-0">
                      <span className="text-sm font-medium text-neutral-700">{item.label}</span>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 text-sm text-neutral-500">
                          <input
                            type="checkbox"
                            defaultChecked={item.email}
                            className="h-4 w-4 rounded border-neutral-300 text-amber-600"
                          />
                          Email
                        </label>
                        <label className="flex items-center gap-2 text-sm text-neutral-500">
                          <input
                            type="checkbox"
                            defaultChecked={item.push}
                            className="h-4 w-4 rounded border-neutral-300 text-amber-600"
                          />
                          Push
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-neutral-200">
                <Button onClick={handleSave} loading={isSaving}>
                  Save changes
                </Button>
              </div>
            </div>
          )}

          {/* Language & Region */}
          {activeSection === 'language' && (
            <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br', sections[2].color)}>
                  <Globe className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">Language & Region</h2>
                  <p className="text-sm text-neutral-500">Set your language and regional preferences</p>
                </div>
              </div>

              <Select
                label="Language"
                value={language}
                onValueChange={(value) => setLanguage(value as Language)}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'uk', label: 'Ukrainian' },
                  { value: 'de', label: 'Deutsch' },
                  { value: 'fr', label: 'Français' },
                ]}
              />

              <Select
                label="Timezone"
                value={timezone}
                onValueChange={setTimezone}
                options={[
                  { value: 'America/New_York', label: 'New York (UTC-5)' },
                  { value: 'America/Los_Angeles', label: 'Los Angeles (UTC-8)' },
                  { value: 'Europe/London', label: 'London (UTC+0)' },
                  { value: 'Europe/Kyiv', label: 'Kyiv (UTC+2)' },
                ]}
              />

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-3">
                  Date format
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'mdy', label: 'MM/DD/YYYY', example: '03/01/2026' },
                    { value: 'dmy', label: 'DD.MM.YYYY', example: '01.03.2026' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      className="flex flex-col p-4 rounded-xl border-2 border-neutral-200 hover:border-emerald-300 text-left transition-all"
                    >
                      <span className="font-medium text-neutral-900">{option.label}</span>
                      <span className="text-sm text-neutral-500">{option.example}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-neutral-200">
                <Button onClick={handleSave} loading={isSaving}>
                  Save changes
                </Button>
              </div>
            </div>
          )}

          {/* Privacy & Security */}
          {activeSection === 'privacy' && (
            <div className="space-y-6">
              <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 space-y-6">
                <div className="flex items-center gap-3">
                  <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br', sections[3].color)}>
                    <Monitor className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900">Active Sessions</h2>
                    <p className="text-sm text-neutral-500">Manage devices where you're logged in</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {activeSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                          <Monitor className="h-5 w-5 text-neutral-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-neutral-900">{session.device}</p>
                            {session.current && (
                              <Badge variant="success" size="sm">Current</Badge>
                            )}
                          </div>
                          <p className="text-sm text-neutral-500">
                            {session.location} • {session.lastActive}
                          </p>
                        </div>
                      </div>
                      {!session.current && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevokeSession(session.id)}
                        >
                          Terminate
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  variant="outline"
                  onClick={handleRevokeAllSessions}
                  className="w-full"
                >
                  Terminate all other sessions
                </Button>
              </div>

              <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                    <Download className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900">Data & Privacy</h2>
                    <p className="text-sm text-neutral-500">Manage your personal data</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Download className="h-5 w-5 text-neutral-400" />
                      <div>
                        <p className="font-medium text-neutral-900">Download my data</p>
                        <p className="text-sm text-neutral-500">
                          Get a copy of all your data
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Request
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-danger-50 rounded-xl border border-danger-200">
                    <div className="flex items-center gap-3">
                      <Trash2 className="h-5 w-5 text-danger-500" />
                      <div>
                        <p className="font-medium text-danger-900">Delete account</p>
                        <p className="text-sm text-danger-600">
                          Permanently delete your account and data
                        </p>
                      </div>
                    </div>
                    <Button variant="danger" size="sm">
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Keyboard Shortcuts */}
          {activeSection === 'shortcuts' && (
            <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br', sections[4].color)}>
                  <Keyboard className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">Keyboard Shortcuts</h2>
                  <p className="text-sm text-neutral-500">Quick actions for portal navigation</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-fuchsia-50 border border-purple-200 rounded-xl p-4 flex items-center gap-3">
                <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <Keyboard className="h-5 w-5 text-purple-600" />
                </div>
                <p className="text-sm text-purple-700">
                  Press <kbd className="px-2 py-1 bg-white rounded-lg border border-purple-200 font-mono text-xs shadow-sm">⌘K</kbd> or{' '}
                  <kbd className="px-2 py-1 bg-white rounded-lg border border-purple-200 font-mono text-xs shadow-sm">Ctrl+K</kbd> anywhere
                  to open the command palette.
                </p>
              </div>

              <div className="divide-y divide-neutral-100">
                {shortcuts.map((shortcut, index) => (
                  <div key={index} className="flex items-center justify-between py-4">
                    <span className="text-neutral-700 font-medium">{shortcut.action}</span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, keyIndex) => (
                        <span key={keyIndex}>
                          <kbd className="px-3 py-1.5 bg-neutral-100 rounded-lg border border-neutral-200 font-mono text-sm text-neutral-600 shadow-sm">
                            {key}
                          </kbd>
                          {keyIndex < shortcut.keys.length - 1 && (
                            <span className="mx-1 text-neutral-400">+</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
