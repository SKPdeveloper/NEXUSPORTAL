import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { toast } from '@/stores/uiStore'
import { Button, Input, Textarea } from '@/components/ui'
import {
  ArrowLeft,
  Upload,
  Palette,
  Type,
  Image,
  Monitor,
  Smartphone,
  Eye,
  Check,
  RefreshCw,
} from 'lucide-react'

interface BrandingSettings {
  companyName: string
  tagline: string
  primaryColor: string
  secondaryColor: string
  logoUrl: string
  faviconUrl: string
  loginBackgroundUrl: string
  customCss: string
}

const defaultBranding: BrandingSettings = {
  companyName: 'Veltora',
  tagline: 'Your trusted technology partner',
  primaryColor: '#4f6ef7',
  secondaryColor: '#1a1a2e',
  logoUrl: '/logo.svg',
  faviconUrl: '/favicon.ico',
  loginBackgroundUrl: '',
  customCss: '',
}

const colorPresets = [
  { name: 'Blue', primary: '#4f6ef7', secondary: '#1a1a2e' },
  { name: 'Teal', primary: '#14b8a6', secondary: '#134e4a' },
  { name: 'Purple', primary: '#8b5cf6', secondary: '#2e1065' },
  { name: 'Orange', primary: '#f97316', secondary: '#431407' },
  { name: 'Pink', primary: '#ec4899', secondary: '#500724' },
  { name: 'Green', primary: '#22c55e', secondary: '#14532d' },
]

export function AdminBrandingPage() {
  const [settings, setSettings] = useState<BrandingSettings>(defaultBranding)
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop')
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'general' | 'colors' | 'images' | 'advanced'>('general')

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    toast.success('Branding settings saved successfully.')
    setIsSaving(false)
  }

  const handleReset = () => {
    setSettings(defaultBranding)
    toast.success('Settings reset to defaults.')
  }

  const updateSetting = <K extends keyof BrandingSettings>(
    key: K,
    value: BrandingSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Type },
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'images', label: 'Images', icon: Image },
    { id: 'advanced', label: 'Advanced', icon: Monitor },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Admin
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900">Branding</h1>
          <p className="text-neutral-500 mt-1">
            Customize the portal appearance for your clients.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={handleReset} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Reset
          </Button>
          <Button onClick={handleSave} loading={isSaving}>
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Settings panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="bg-white border border-neutral-200 rounded-xl">
            <div className="border-b border-neutral-200">
              <nav className="flex -mb-px">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={cn(
                      'flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                      activeTab === tab.id
                        ? 'border-brand-500 text-brand-600'
                        : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                    )}
                  >
                    <tab.icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {/* General tab */}
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <Input
                    label="Company Name"
                    value={settings.companyName}
                    onChange={(e) => updateSetting('companyName', e.target.value)}
                    helper="This appears in the header and emails."
                  />
                  <Input
                    label="Tagline"
                    value={settings.tagline}
                    onChange={(e) => updateSetting('tagline', e.target.value)}
                    helper="A short description shown on the login page."
                  />
                </div>
              )}

              {/* Colors tab */}
              {activeTab === 'colors' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-3">
                      Color Presets
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                      {colorPresets.map((preset) => (
                        <button
                          key={preset.name}
                          onClick={() => {
                            updateSetting('primaryColor', preset.primary)
                            updateSetting('secondaryColor', preset.secondary)
                          }}
                          className={cn(
                            'p-3 rounded-lg border-2 transition-all',
                            settings.primaryColor === preset.primary
                              ? 'border-brand-500 ring-2 ring-brand-500/20'
                              : 'border-neutral-200 hover:border-neutral-300'
                          )}
                        >
                          <div className="flex gap-1 mb-2">
                            <div
                              className="h-6 w-6 rounded"
                              style={{ backgroundColor: preset.primary }}
                            />
                            <div
                              className="h-6 w-6 rounded"
                              style={{ backgroundColor: preset.secondary }}
                            />
                          </div>
                          <p className="text-xs text-neutral-600 text-center">
                            {preset.name}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                        Primary Color
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={settings.primaryColor}
                          onChange={(e) => updateSetting('primaryColor', e.target.value)}
                          className="h-10 w-14 rounded border border-neutral-200 cursor-pointer"
                        />
                        <Input
                          value={settings.primaryColor}
                          onChange={(e) => updateSetting('primaryColor', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-neutral-500 mt-1">
                        Used for buttons, links, and accents.
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                        Secondary Color
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={settings.secondaryColor}
                          onChange={(e) => updateSetting('secondaryColor', e.target.value)}
                          className="h-10 w-14 rounded border border-neutral-200 cursor-pointer"
                        />
                        <Input
                          value={settings.secondaryColor}
                          onChange={(e) => updateSetting('secondaryColor', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-neutral-500 mt-1">
                        Used for headers and dark backgrounds.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Images tab */}
              {activeTab === 'images' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Logo
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-32 bg-neutral-100 rounded-lg flex items-center justify-center border border-neutral-200">
                        {settings.logoUrl ? (
                          <img
                            src={settings.logoUrl}
                            alt="Logo"
                            className="max-h-12 max-w-28"
                          />
                        ) : (
                          <span className="text-neutral-400 text-sm">No logo</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <Button variant="outline" leftIcon={<Upload className="h-4 w-4" />}>
                          Upload Logo
                        </Button>
                        <p className="text-xs text-neutral-500 mt-2">
                          Recommended: SVG or PNG, 200x50px minimum
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Favicon
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-neutral-100 rounded-lg flex items-center justify-center border border-neutral-200">
                        {settings.faviconUrl ? (
                          <img
                            src={settings.faviconUrl}
                            alt="Favicon"
                            className="h-8 w-8"
                          />
                        ) : (
                          <span className="text-neutral-400 text-xs">ICO</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <Button variant="outline" leftIcon={<Upload className="h-4 w-4" />}>
                          Upload Favicon
                        </Button>
                        <p className="text-xs text-neutral-500 mt-2">
                          ICO or PNG, 32x32px or 64x64px
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Login Page Background
                    </label>
                    <div className="border-2 border-dashed border-neutral-200 rounded-lg p-8 text-center hover:border-neutral-300 transition-colors cursor-pointer">
                      <Upload className="h-8 w-8 text-neutral-400 mx-auto mb-2" />
                      <p className="text-sm text-neutral-600">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-neutral-500 mt-1">
                        JPG, PNG or WebP up to 5MB
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Advanced tab */}
              {activeTab === 'advanced' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Custom CSS
                    </label>
                    <Textarea
                      value={settings.customCss}
                      onChange={(e) => updateSetting('customCss', e.target.value)}
                      placeholder={`/* Custom styles */\n.brand-header {\n  background: linear-gradient(...);\n}`}
                      rows={10}
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-neutral-500 mt-2">
                      Advanced users can add custom CSS to override default styles.
                      Changes are applied after saving.
                    </p>
                  </div>

                  <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
                    <p className="text-sm text-warning-700">
                      <strong>Warning:</strong> Custom CSS can break the portal layout if not
                      written correctly. Test thoroughly before saving.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preview panel */}
        <div className="space-y-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Preview
              </h3>
              <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-1">
                <button
                  onClick={() => setPreviewMode('desktop')}
                  className={cn(
                    'p-1.5 rounded transition-colors',
                    previewMode === 'desktop'
                      ? 'bg-white shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-700'
                  )}
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setPreviewMode('mobile')}
                  className={cn(
                    'p-1.5 rounded transition-colors',
                    previewMode === 'mobile'
                      ? 'bg-white shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-700'
                  )}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mock preview */}
            <div
              className={cn(
                'border border-neutral-200 rounded-lg overflow-hidden mx-auto transition-all',
                previewMode === 'mobile' ? 'w-48' : 'w-full'
              )}
            >
              {/* Header preview */}
              <div
                className="px-3 py-2 flex items-center gap-2"
                style={{ backgroundColor: settings.secondaryColor }}
              >
                <div className="h-6 w-6 bg-white/20 rounded" />
                <span className="text-white text-xs font-medium">
                  {settings.companyName}
                </span>
              </div>

              {/* Content preview */}
              <div className="bg-neutral-50 p-3 space-y-2">
                <div className="bg-white rounded p-2">
                  <div className="h-2 w-20 bg-neutral-200 rounded mb-1" />
                  <div className="h-2 w-full bg-neutral-100 rounded" />
                </div>
                <button
                  className="w-full py-1.5 rounded text-white text-xs font-medium"
                  style={{ backgroundColor: settings.primaryColor }}
                >
                  Button
                </button>
                <div className="flex gap-2">
                  <div className="flex-1 h-8 bg-white rounded border border-neutral-200" />
                  <div
                    className="h-8 w-8 rounded flex items-center justify-center"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    <Check className="h-4 w-4 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live sites preview */}
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <h4 className="text-sm font-medium text-neutral-700 mb-3">
              Branding will appear on:
            </h4>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success-500" />
                Client portal
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success-500" />
                Login page
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success-500" />
                Email notifications
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success-500" />
                Client invitations
              </li>
            </ul>
          </div>

          {/* Tips */}
          <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
            <h4 className="text-sm font-medium text-brand-800 mb-2">
              Branding Tips
            </h4>
            <ul className="space-y-1 text-sm text-brand-700">
              <li>• Use contrasting colors for readability</li>
              <li>• Keep your logo simple and recognizable</li>
              <li>• Test on both light and dark backgrounds</li>
              <li>• Ensure text remains legible</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
