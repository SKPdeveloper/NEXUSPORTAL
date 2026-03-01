import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/uiStore'
import { Button, Badge, Modal } from '@/components/ui'
import {
  ArrowLeft,
  Download,
  FileText,
  Calendar,
  User,
  Clock,
  Eye,
  Share2,
  MoreVertical,
  History,
  AlertTriangle,
  CheckCircle,
  Lock,
} from 'lucide-react'

interface DocumentVersion {
  version: number
  uploadedAt: string
  uploadedBy: string
  size: string
  notes?: string
}

const mockDocument = {
  id: 'DOC-001',
  title: 'Q1 2026 Financial Report',
  description: 'Quarterly financial report including revenue breakdown, expense analysis, and projections for Q2. This document is confidential and for internal use only.',
  category: 'Reports',
  fileType: 'PDF',
  fileSize: '2.4 MB',
  uploadedAt: '2025-02-28',
  uploadedBy: {
    name: 'Jane Doe',
    email: 'jane.doe@veltora.io',
  },
  expiresAt: '2025-06-30',
  downloadCount: 12,
  isWatermarked: true,
  requiresConfirmation: true,
  currentVersion: 3,
}

const mockVersions: DocumentVersion[] = [
  { version: 3, uploadedAt: '2025-02-28 10:30', uploadedBy: 'Jane Doe', size: '2.4 MB', notes: 'Final version with corrections' },
  { version: 2, uploadedAt: '2025-02-25 14:15', uploadedBy: 'Jane Doe', size: '2.3 MB', notes: 'Updated projections' },
  { version: 1, uploadedAt: '2025-02-20 09:00', uploadedBy: 'Mike Kim', size: '2.1 MB', notes: 'Initial upload' },
]

export function DocumentDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const isManager = user?.role === 'manager' || user?.role === 'admin'

  const [isDownloading, setIsDownloading] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [showVersions, setShowVersions] = useState(false)

  const handleDownload = async () => {
    if (mockDocument.requiresConfirmation && !isManager) {
      setShowConfirmation(true)
      return
    }

    await performDownload()
  }

  const performDownload = async () => {
    setIsDownloading(true)
    setShowConfirmation(false)

    // Simulate download preparation
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast.success('Download started.')
    setIsDownloading(false)
  }

  const daysUntilExpiry = mockDocument.expiresAt
    ? Math.ceil((new Date(mockDocument.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/documents"
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to documents
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 bg-brand-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <FileText className="h-7 w-7 text-brand-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">{mockDocument.title}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <Badge variant="neutral">{mockDocument.category}</Badge>
                <span className="text-sm text-neutral-500">{mockDocument.fileType} • {mockDocument.fileSize}</span>
                <span className="text-sm text-neutral-500">Version {mockDocument.currentVersion}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleDownload}
              loading={isDownloading}
              leftIcon={<Download className="h-4 w-4" />}
            >
              {isDownloading ? 'Preparing...' : 'Download'}
            </Button>
            {isManager && (
              <Button variant="outline" leftIcon={<MoreVertical className="h-4 w-4" />}>
                Options
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Alerts */}
      {daysUntilExpiry && daysUntilExpiry <= 30 && (
        <div className={cn(
          'rounded-lg p-4 flex items-start gap-3',
          daysUntilExpiry <= 7 ? 'bg-danger-50 border border-danger-200' : 'bg-warning-50 border border-warning-200'
        )}>
          <AlertTriangle className={cn(
            'h-5 w-5 flex-shrink-0',
            daysUntilExpiry <= 7 ? 'text-danger-500' : 'text-warning-500'
          )} />
          <div>
            <p className={cn(
              'font-medium',
              daysUntilExpiry <= 7 ? 'text-danger-800' : 'text-warning-800'
            )}>
              Access expires {daysUntilExpiry <= 7 ? 'soon' : 'in ' + daysUntilExpiry + ' days'}
            </p>
            <p className={cn(
              'text-sm',
              daysUntilExpiry <= 7 ? 'text-danger-600' : 'text-warning-600'
            )}>
              This document will no longer be accessible after {new Date(mockDocument.expiresAt!).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
              })}.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content - Preview */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="font-semibold text-neutral-900">Document Preview</h3>
              <div className="flex items-center gap-2 text-sm text-neutral-500">
                <Eye className="h-4 w-4" />
                {mockDocument.downloadCount} downloads
              </div>
            </div>

            {/* PDF Preview placeholder */}
            <div className="aspect-[3/4] bg-neutral-100 flex items-center justify-center">
              <div className="text-center p-8">
                <FileText className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
                <p className="text-neutral-600 font-medium mb-2">PDF Preview</p>
                <p className="text-sm text-neutral-500">
                  Document preview would render here using PDF.js
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          {mockDocument.description && (
            <div className="bg-white border border-neutral-200 rounded-xl p-6 mt-6">
              <h3 className="font-semibold text-neutral-900 mb-3">Description</h3>
              <p className="text-neutral-700 leading-relaxed">{mockDocument.description}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Document info */}
          <div className="bg-white border border-neutral-200 rounded-xl p-6">
            <h3 className="font-semibold text-neutral-900 mb-4">Document Details</h3>
            <dl className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 text-neutral-400 mt-0.5" />
                <div>
                  <dt className="text-sm text-neutral-500">Shared by</dt>
                  <dd className="font-medium text-neutral-900">{mockDocument.uploadedBy.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-neutral-400 mt-0.5" />
                <div>
                  <dt className="text-sm text-neutral-500">Uploaded</dt>
                  <dd className="font-medium text-neutral-900">
                    {new Date(mockDocument.uploadedAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </dd>
                </div>
              </div>
              {mockDocument.expiresAt && (
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-neutral-400 mt-0.5" />
                  <div>
                    <dt className="text-sm text-neutral-500">Available until</dt>
                    <dd className="font-medium text-neutral-900">
                      {new Date(mockDocument.expiresAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </dd>
                  </div>
                </div>
              )}
            </dl>
          </div>

          {/* Security info */}
          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6">
            <h3 className="font-semibold text-neutral-900 mb-4 flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Security
            </h3>
            <div className="space-y-3">
              {mockDocument.isWatermarked && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-success-500" />
                  <span className="text-neutral-700">Watermarked downloads</span>
                </div>
              )}
              {mockDocument.requiresConfirmation && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-success-500" />
                  <span className="text-neutral-700">Confidentiality confirmation</span>
                </div>
              )}
            </div>
          </div>

          {/* Version history */}
          <div className="bg-white border border-neutral-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
                <History className="h-4 w-4" />
                Version History
              </h3>
              <button
                onClick={() => setShowVersions(true)}
                className="text-sm text-brand-600 hover:text-brand-700"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {mockVersions.slice(0, 2).map((version) => (
                <div key={version.version} className="flex items-start gap-3">
                  <div className="h-6 w-6 bg-neutral-100 rounded-full flex items-center justify-center text-xs font-medium text-neutral-600">
                    v{version.version}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-neutral-900">{version.notes || 'No notes'}</p>
                    <p className="text-xs text-neutral-500">
                      {version.uploadedBy} • {new Date(version.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Share info (clients cannot share) */}
          <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Share2 className="h-5 w-5 text-brand-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-brand-800">
                  Sharing is restricted
                </p>
                <p className="text-sm text-brand-600">
                  This document can only be viewed by you. Do not share externally.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation modal */}
      <Modal
        open={showConfirmation}
        onOpenChange={setShowConfirmation}
        title="Confidential Document"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-neutral-600">
            This document is marked as confidential. By downloading, you acknowledge that:
          </p>
          <ul className="space-y-2 text-sm text-neutral-600">
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-success-500 flex-shrink-0 mt-0.5" />
              You will not share this document with unauthorized parties
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-success-500 flex-shrink-0 mt-0.5" />
              Downloads are logged and may be watermarked
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-success-500 flex-shrink-0 mt-0.5" />
              You will handle this document according to your agreement with Veltora
            </li>
          </ul>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" onClick={() => setShowConfirmation(false)}>
              Cancel
            </Button>
            <Button onClick={performDownload} loading={isDownloading}>
              I understand, download
            </Button>
          </div>
        </div>
      </Modal>

      {/* Version history modal */}
      <Modal
        open={showVersions}
        onOpenChange={setShowVersions}
        title="Version History"
        size="md"
      >
        <div className="space-y-4">
          {mockVersions.map((version) => (
            <div
              key={version.version}
              className={cn(
                'p-4 rounded-lg border',
                version.version === mockDocument.currentVersion
                  ? 'border-brand-300 bg-brand-50'
                  : 'border-neutral-200'
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Badge variant={version.version === mockDocument.currentVersion ? 'info' : 'neutral'} size="sm">
                    v{version.version}
                  </Badge>
                  {version.version === mockDocument.currentVersion && (
                    <span className="text-xs text-brand-600">Current</span>
                  )}
                </div>
                <Button variant="ghost" size="sm" leftIcon={<Download className="h-4 w-4" />}>
                  Download
                </Button>
              </div>
              <p className="text-sm text-neutral-700">{version.notes || 'No notes'}</p>
              <p className="text-xs text-neutral-500 mt-2">
                {version.uploadedBy} • {version.uploadedAt} • {version.size}
              </p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  )
}
