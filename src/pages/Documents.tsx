import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useDocumentStore, Document, DocumentCategory, formatFileSize } from '@/stores/documentStore'
import { toast } from '@/stores/uiStore'
import { cn, formatDate } from '@/lib/utils'
import {
  Button,
  Badge,
  Input,
  Textarea,
  Modal,
  EmptyDocumentsClient,
  EmptyDocumentsManager,
  ParallaxHero,
  heroBackgrounds,
} from '@/components/ui'
import {
  Upload,
  Search,
  Grid3X3,
  List,
  FileText,
  File,
  Image,
  FileSpreadsheet,
  Download,
  Eye,
  Clock,
  Sparkles,
  Lock,
  FolderOpen,
  FileArchive,
  Plus,
  Link as LinkIcon,
  X,
  Edit3,
  Trash2,
  Share2,
  MoreVertical,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Tag,
  Users,
  History,
} from 'lucide-react'

type ViewMode = 'grid' | 'list'
type CategoryFilter = 'all' | DocumentCategory

const categories: { value: CategoryFilter; label: string; icon: React.ElementType }[] = [
  { value: 'all', label: 'All', icon: FolderOpen },
  { value: 'contracts', label: 'Contracts', icon: FileText },
  { value: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { value: 'technical', label: 'Technical', icon: File },
  { value: 'design', label: 'Design', icon: Image },
  { value: 'other', label: 'Other', icon: File },
]

const getFileIcon = (fileType: string) => {
  const type = fileType.toLowerCase()
  if (type.includes('pdf')) {
    return { icon: FileText, color: 'bg-danger-100 text-danger-600' }
  }
  if (type.includes('sheet') || type.includes('excel') || type.includes('csv')) {
    return { icon: FileSpreadsheet, color: 'bg-success-100 text-success-600' }
  }
  if (type.includes('zip') || type.includes('rar') || type.includes('archive')) {
    return { icon: FileArchive, color: 'bg-purple-100 text-purple-600' }
  }
  if (type.includes('image') || type.includes('png') || type.includes('jpg')) {
    return { icon: Image, color: 'bg-info-100 text-info-600' }
  }
  return { icon: File, color: 'bg-neutral-100 text-neutral-600' }
}

const getFileExtension = (fileName: string): string => {
  return fileName.split('.').pop()?.toUpperCase() || 'FILE'
}

export function DocumentsPage() {
  const { user } = useAuthStore()
  const {
    documents,
    fetchDocuments,
    uploadDocument,
    updateDocument,
    deleteDocument,
    getDocumentsByUserId,
    getAllDocuments,
    incrementDownloadCount,
    isLoading: storeLoading,
  } = useDocumentStore()

  // Завантажуємо документи при монтуванні
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Upload form state
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file')
  const [uploadFiles, setUploadFiles] = useState<File[]>([])
  const [uploadUrl, setUploadUrl] = useState('')
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadDescription, setUploadDescription] = useState('')
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>('other')
  const [uploadTags, setUploadTags] = useState('')
  const [uploading, setUploading] = useState(false)

  // Edit form state
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCategory, setEditCategory] = useState<DocumentCategory>('other')

  const isManager = user?.role === 'manager' || user?.role === 'admin'

  // Get documents based on role
  const userDocuments = isManager ? getAllDocuments() : getDocumentsByUserId(user?.id || '')

  const filteredDocuments = userDocuments.filter((doc) => {
    if (doc.status === 'archived' && !isManager) return false
    if (categoryFilter !== 'all' && doc.category !== categoryFilter) return false
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        doc.title.toLowerCase().includes(query) ||
        doc.fileName.toLowerCase().includes(query) ||
        doc.description?.toLowerCase().includes(query) ||
        doc.tags?.some((tag) => tag.toLowerCase().includes(query))
      )
    }
    return true
  })

  // Statistics
  const stats = {
    total: userDocuments.filter((d) => d.status === 'active').length,
    contracts: userDocuments.filter((d) => d.category === 'contracts' && d.status === 'active').length,
    reports: userDocuments.filter((d) => d.category === 'reports' && d.status === 'active').length,
    technical: userDocuments.filter((d) => d.category === 'technical' && d.status === 'active').length,
    expiringSoon: userDocuments.filter((d) => {
      if (!d.expiresAt) return false
      const daysUntilExpiry = Math.ceil(
        (new Date(d.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      )
      return daysUntilExpiry > 0 && daysUntilExpiry <= 30
    }).length,
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    // Check each file size
    const validFiles: File[] = []
    for (const file of files) {
      if (file.size > 25 * 1024 * 1024) {
        toast.error(`File "${file.name}" is too large. Maximum size is 25 MB.`)
        continue
      }
      validFiles.push(file)
    }

    if (validFiles.length > 0) {
      setUploadFiles((prev) => [...prev, ...validFiles])
      if (!uploadTitle && validFiles.length === 1) {
        setUploadTitle(validFiles[0].name.replace(/\.[^/.]+$/, ''))
      }
    }
  }

  const removeUploadFile = (index: number) => {
    setUploadFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (!user) return

    if (uploadMode === 'file' && uploadFiles.length === 0) {
      toast.error('Please select files to upload.')
      return
    }

    if (uploadMode === 'url' && !uploadUrl.trim()) {
      toast.error('Please enter a URL.')
      return
    }

    // URL mode requires title
    if (uploadMode === 'url' && !uploadTitle.trim()) {
      toast.error('Please enter a document title.')
      return
    }

    setUploading(true)

    try {
      if (uploadMode === 'file') {
        // Upload each file to server
        for (const file of uploadFiles) {
          await uploadDocument(file, {
            title: uploadTitle || file.name.replace(/\.[^/.]+$/, ''),
            description: uploadDescription || undefined,
            category: uploadCategory,
            tags: uploadTags ? uploadTags.split(',').map((t) => t.trim()) : undefined,
            watermark: false,
          });
        }

        toast.success(`${uploadFiles.length} document(s) uploaded successfully!`)
      } else {
        // URL mode - not supported yet, show message
        toast.error('URL upload is not supported yet. Please use file upload.')
        return
      }

      resetUploadForm()
      setShowUploadModal(false)
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload document.')
    } finally {
      setUploading(false)
    }
  }

  const resetUploadForm = () => {
    setUploadFiles([])
    setUploadUrl('')
    setUploadTitle('')
    setUploadDescription('')
    setUploadCategory('other')
    setUploadTags('')
    setUploadMode('file')
  }

  const handleView = (doc: Document) => {
    setSelectedDoc(doc)
    setShowViewModal(true)
  }

  const handleEdit = (doc: Document) => {
    setSelectedDoc(doc)
    setEditTitle(doc.title)
    setEditDescription(doc.description || '')
    setEditCategory(doc.category)
    setShowEditModal(true)
  }

  const handleSaveEdit = () => {
    if (!selectedDoc) return

    updateDocument(selectedDoc.id, {
      title: editTitle,
      description: editDescription || undefined,
      category: editCategory,
    })

    toast.success('Document updated.')
    setShowEditModal(false)
    setSelectedDoc(null)
  }

  const handleDownload = (doc: Document) => {
    incrementDownloadCount(doc.id)

    // For demo, just show a toast
    if (doc.fileUrl?.startsWith('data:')) {
      // Create download link for data URL
      const link = document.createElement('a')
      link.href = doc.fileUrl
      link.download = doc.fileName
      link.click()
    } else if (doc.fileUrl) {
      window.open(doc.fileUrl, '_blank')
    }

    toast.success('Download started.')
  }

  const handleDelete = async (doc: Document) => {
    if (confirm(`Are you sure you want to delete "${doc.title}"?`)) {
      try {
        await deleteDocument(doc.id);
        toast.success('Document deleted.');
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete document.');
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.documents}
        overlayGradient="from-blue-600/90 via-indigo-700/85 to-purple-900/90"
        className="rounded-2xl"
        minHeight="220px"
      >
        <div className="p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FolderOpen className="h-5 w-5 text-blue-200" />
                <span className="text-blue-200 text-sm font-medium">Document Hub</span>
              </div>
              <h1 className="text-3xl font-bold mb-2">Documents</h1>
              <p className="text-blue-100 max-w-xl">
                {isManager
                  ? 'View and manage client documents.'
                  : 'Upload and manage your documents and files.'}
              </p>
            </div>

            <Button
              onClick={() => setShowUploadModal(true)}
              leftIcon={<Plus className="h-4 w-4" />}
              className="bg-white/10 hover:bg-white/20 text-white border-0"
            >
              Upload Document
            </Button>
          </div>
        </div>
      </ParallaxHero>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FolderOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.total}</p>
              <p className="text-neutral-500 text-sm">Total</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-danger-100 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-danger-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.contracts}</p>
              <p className="text-neutral-500 text-sm">Contracts</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-success-100 rounded-lg flex items-center justify-center">
              <FileSpreadsheet className="h-5 w-5 text-success-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.reports}</p>
              <p className="text-neutral-500 text-sm">Reports</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <File className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.technical}</p>
              <p className="text-neutral-500 text-sm">Technical</p>
            </div>
          </div>
        </div>
        {stats.expiringSoon > 0 && (
          <div className="bg-warning-50 border border-warning-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-warning-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-warning-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-warning-700">{stats.expiringSoon}</p>
                <p className="text-warning-600 text-sm">Expiring soon</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategoryFilter(cat.value)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                categoryFilter === cat.value
                  ? 'bg-brand-100 text-brand-700'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              )}
            >
              <cat.icon className="h-4 w-4" />
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent w-64"
            />
          </div>

          <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'grid' ? 'bg-brand-100 text-brand-600' : 'text-neutral-500 hover:bg-neutral-100'
              )}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'list' ? 'bg-brand-100 text-brand-600' : 'text-neutral-500 hover:bg-neutral-100'
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Document List */}
      {filteredDocuments.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12">
          {isManager ? <EmptyDocumentsManager /> : <EmptyDocumentsClient onAction={() => setShowUploadModal(true)} />}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDocuments.map((doc) => {
            const fileIcon = getFileIcon(doc.fileType)
            const FileIcon = fileIcon.icon

            return (
              <div
                key={doc.id}
                className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-lg hover:border-brand-200 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn('h-12 w-12 rounded-lg flex items-center justify-center', fileIcon.color)}>
                    <FileIcon className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-mono text-neutral-400">{getFileExtension(doc.fileName)}</span>
                </div>

                <h3 className="font-semibold text-neutral-900 mb-1 truncate" title={doc.title}>
                  {doc.title}
                </h3>

                {doc.description && (
                  <p className="text-neutral-500 text-sm mb-3 line-clamp-2">{doc.description}</p>
                )}

                <div className="flex items-center gap-2 text-xs text-neutral-500 mb-4">
                  <span>{formatFileSize(doc.fileSize)}</span>
                  <span>•</span>
                  <span>{formatDate(doc.createdAt, { dateStyle: 'medium' })}</span>
                </div>

                {doc.tags && doc.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {doc.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="neutral" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-4 border-t border-neutral-100">
                  <Button size="sm" variant="ghost" onClick={() => handleView(doc)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDownload(doc)}>
                    <Download className="h-4 w-4" />
                  </Button>
                  {isManager && (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(doc)}>
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(doc)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-neutral-500">Document</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-neutral-500">Category</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-neutral-500">Size</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-neutral-500">Date</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-neutral-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredDocuments.map((doc) => {
                const fileIcon = getFileIcon(doc.fileType)
                const FileIcon = fileIcon.icon

                return (
                  <tr key={doc.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', fileIcon.color)}>
                          <FileIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-neutral-900">{doc.title}</p>
                          <p className="text-neutral-500 text-sm">{doc.fileName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral">{doc.category}</Badge>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">{formatFileSize(doc.fileSize)}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatDate(doc.createdAt, { dateStyle: 'medium' })}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleView(doc)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDownload(doc)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        {isManager && (
                          <Button size="sm" variant="ghost" onClick={() => handleEdit(doc)}>
                            <Edit3 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Modal */}
      <Modal open={showUploadModal} onOpenChange={setShowUploadModal} title="Upload Document" size="lg">
        <div className="space-y-6">
          {/* Upload mode toggle */}
          <div className="flex items-center gap-2 p-1 bg-neutral-100 rounded-lg w-fit">
            <button
              onClick={() => setUploadMode('file')}
              className={cn(
                'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                uploadMode === 'file' ? 'bg-white shadow text-neutral-900' : 'text-neutral-600'
              )}
            >
              <Upload className="h-4 w-4 inline mr-2" />
              Local File
            </button>
            <button
              onClick={() => setUploadMode('url')}
              className={cn(
                'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                uploadMode === 'url' ? 'bg-white shadow text-neutral-900' : 'text-neutral-600'
              )}
            >
              <LinkIcon className="h-4 w-4 inline mr-2" />
              From URL
            </button>
          </div>

          {uploadMode === 'file' ? (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileSelect}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.zip,.rar"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-neutral-300 rounded-xl p-6 text-center cursor-pointer hover:border-brand-500 hover:bg-brand-50/50 transition-colors"
              >
                <Upload className="h-10 w-10 mx-auto mb-2 text-neutral-400" />
                <p className="font-medium text-neutral-900 mb-1">
                  Click to select files
                </p>
                <p className="text-neutral-500 text-sm">
                  PDF, DOC, XLS, PNG, JPG, ZIP — max 25 MB per file
                </p>
              </div>

              {/* Selected files list */}
              {uploadFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-neutral-700">
                    Selected files ({uploadFiles.length}):
                  </p>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {uploadFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-neutral-50 rounded-lg px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm text-neutral-900 truncate">{file.name}</span>
                          <span className="text-xs text-neutral-500 flex-shrink-0">
                            {formatFileSize(file.size)}
                          </span>
                        </div>
                        <button
                          onClick={() => removeUploadFile(index)}
                          className="p-1 hover:bg-neutral-200 rounded flex-shrink-0"
                        >
                          <X className="h-4 w-4 text-neutral-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Input
              label="Document URL"
              placeholder="https://example.com/document.pdf"
              value={uploadUrl}
              onChange={(e) => setUploadUrl(e.target.value)}
              leftIcon={<LinkIcon className="h-4 w-4" />}
            />
          )}

          <Input
            label="Document Title"
            placeholder="Enter document title"
            value={uploadTitle}
            onChange={(e) => setUploadTitle(e.target.value)}
            required
          />

          <Textarea
            label="Description (optional)"
            placeholder="Describe what this document contains..."
            value={uploadDescription}
            onChange={(e) => setUploadDescription(e.target.value)}
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Category</label>
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as DocumentCategory)}
                className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              >
                <option value="contracts">Contracts</option>
                <option value="reports">Reports</option>
                <option value="technical">Technical</option>
                <option value="design">Design</option>
                <option value="other">Other</option>
              </select>
            </div>

            <Input
              label="Tags (optional)"
              placeholder="tag1, tag2, tag3"
              value={uploadTags}
              onChange={(e) => setUploadTags(e.target.value)}
              helper="Comma-separated"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpload} loading={uploading}>
              Upload Document
            </Button>
          </div>
        </div>
      </Modal>

      {/* View Modal */}
      <Modal
        open={showViewModal}
        onOpenChange={setShowViewModal}
        title={selectedDoc?.title || 'Document'}
        size="lg"
      >
        {selectedDoc && (
          <div className="space-y-6">
            {/* Document preview placeholder */}
            <div className="bg-neutral-100 rounded-xl p-8 text-center">
              {selectedDoc.fileType.includes('image') && selectedDoc.fileUrl ? (
                <img
                  src={selectedDoc.fileUrl}
                  alt={selectedDoc.title}
                  className="max-w-full max-h-96 mx-auto rounded-lg"
                />
              ) : (
                <>
                  <File className="h-16 w-16 mx-auto mb-4 text-neutral-400" />
                  <p className="text-neutral-600">Preview not available for this file type.</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => handleDownload(selectedDoc)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download to View
                  </Button>
                </>
              )}
            </div>

            {/* Document info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-neutral-50 rounded-lg p-4">
                <p className="text-neutral-500 text-sm mb-1">File Name</p>
                <p className="font-medium">{selectedDoc.fileName}</p>
              </div>
              <div className="bg-neutral-50 rounded-lg p-4">
                <p className="text-neutral-500 text-sm mb-1">Size</p>
                <p className="font-medium">{formatFileSize(selectedDoc.fileSize)}</p>
              </div>
              <div className="bg-neutral-50 rounded-lg p-4">
                <p className="text-neutral-500 text-sm mb-1">Uploaded</p>
                <p className="font-medium">{formatDate(selectedDoc.createdAt, { dateStyle: 'long' })}</p>
              </div>
              <div className="bg-neutral-50 rounded-lg p-4">
                <p className="text-neutral-500 text-sm mb-1">Downloads</p>
                <p className="font-medium">{selectedDoc.downloadCount}</p>
              </div>
            </div>

            {selectedDoc.description && (
              <div>
                <h4 className="font-medium text-neutral-900 mb-2">Description</h4>
                <p className="text-neutral-600">{selectedDoc.description}</p>
              </div>
            )}

            {selectedDoc.versions && selectedDoc.versions.length > 1 && (
              <div>
                <h4 className="font-medium text-neutral-900 mb-3 flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Version History
                </h4>
                <div className="space-y-2">
                  {selectedDoc.versions.map((v) => (
                    <div key={v.version} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                      <div>
                        <p className="font-medium">v{v.version}</p>
                        <p className="text-neutral-500 text-sm">{v.notes || 'No notes'}</p>
                      </div>
                      <p className="text-neutral-500 text-sm">
                        {formatDate(v.uploadedAt, { dateStyle: 'medium' })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
              <Button variant="ghost" onClick={() => setShowViewModal(false)}>
                Close
              </Button>
              <Button onClick={() => handleDownload(selectedDoc)}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal open={showEditModal} onOpenChange={setShowEditModal} title="Edit Document" size="md">
        <div className="space-y-4">
          <Input
            label="Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />

          <Textarea
            label="Description"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            rows={3}
          />

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Category</label>
            <select
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value as DocumentCategory)}
              className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            >
              <option value="contracts">Contracts</option>
              <option value="reports">Reports</option>
              <option value="technical">Technical</option>
              <option value="design">Design</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
            <Button variant="ghost" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
