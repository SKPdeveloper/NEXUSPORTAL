import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cn } from '@/lib/utils'
import { Button, Input, Textarea, Select } from '@/components/ui'
import { toast } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'
import { useTicketStore } from '@/stores/ticketStore'
import { ArrowLeft, CheckCircle, Upload, X, FileText } from 'lucide-react'
import type { TicketPriority, TicketCategory } from '@/types'

const ticketSchema = z.object({
  subject: z
    .string()
    .min(1, 'Add a subject so we know what this is about.')
    .max(120, 'Subject must be less than 120 characters.'),
  category: z.enum([
    'account_billing',
    'technical_issue',
    'data_privacy',
    'feature_question',
    'other',
  ]),
  description: z
    .string()
    .min(20, 'Please provide more details (at least 20 characters).'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
})

type TicketFormData = z.infer<typeof ticketSchema>

const categoryOptions = [
  { value: 'account_billing', label: 'Account & Billing' },
  { value: 'technical_issue', label: 'Technical Issue' },
  { value: 'data_privacy', label: 'Data & Privacy' },
  { value: 'feature_question', label: 'Feature Question' },
  { value: 'other', label: 'Other' },
]

const priorityOptions: { value: TicketPriority; label: string; description: string }[] = [
  { value: 'normal', label: 'Normal', description: 'Standard response time' },
  { value: 'high', label: 'High', description: 'Impacts my work' },
  { value: 'urgent', label: 'Urgent', description: 'Blocking issue' },
]

export function NewTicketPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { createTicket } = useTicketStore()
  const [files, setFiles] = useState<File[]>([])
  const [isSuccess, setIsSuccess] = useState(false)
  const [ticketNumber, setTicketNumber] = useState('')
  const [createdTicketId, setCreatedTicketId] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TicketFormData>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      category: 'technical_issue',
      priority: 'normal',
    },
  })

  const selectedPriority = watch('priority')
  const selectedCategory = watch('category')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).filter((file) => {
        if (file.size > 25 * 1024 * 1024) {
          toast.error(`${file.name} is too large. Maximum size is 25 MB.`)
          return false
        }
        return true
      })
      setFiles((prev) => [...prev, ...newFiles].slice(0, 5))
    }
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: TicketFormData) => {
    if (!user) {
      toast.error('You must be logged in to create a ticket.')
      return
    }

    try {
      // Create the ticket via API
      const newTicket = await createTicket({
        subject: data.subject,
        description: data.description,
        priority: data.priority,
        category: data.category,
      })

      setTicketNumber(newTicket.number)
      setCreatedTicketId(newTicket.id)
      setIsSuccess(true)
      toast.success(`Ticket ${newTicket.number} submitted.`)
    } catch {
      toast.error('Failed to submit ticket. Please try again.')
    }
  }

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
          <div className="h-16 w-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-8 w-8 text-success-500" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">
            Your ticket has been submitted.
          </h1>
          <p className="text-lg text-neutral-600 mb-2">
            Ticket #{ticketNumber}
          </p>
          <p className="text-neutral-500 mb-6">
            You'll receive an email confirmation and updates. Expected first
            response: within 3 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={`/tickets/${createdTicketId}`}>
              <Button>View ticket</Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline">Back to dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tickets
        </Link>
        <h1 className="text-2xl font-bold text-neutral-900">New Ticket</h1>
        <p className="text-neutral-500 mt-1">
          Describe your issue and we'll help you out.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white border border-neutral-200 rounded-xl p-6 space-y-6"
      >
        <Input
          label="Subject"
          placeholder="Briefly describe the issue"
          helper="Good: 'Transaction from Apr 12 not categorized'. Not ideal: 'problem with the app'"
          error={errors.subject?.message}
          {...register('subject')}
        />

        <Select
          label="Category"
          value={selectedCategory}
          onValueChange={(value) => setValue('category', value as TicketCategory)}
          options={categoryOptions}
          error={errors.category?.message}
        />

        <Textarea
          label="Description"
          placeholder="Tell us what happened. The more detail, the faster we can help. You can attach screenshots below."
          error={errors.description?.message}
          {...register('description')}
        />

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-3">
            Priority
          </label>
          <div className="grid grid-cols-3 gap-3">
            {priorityOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setValue('priority', option.value)}
                className={cn(
                  'p-4 rounded-lg border text-left transition-all',
                  selectedPriority === option.value
                    ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20'
                    : 'border-neutral-200 hover:border-neutral-300'
                )}
              >
                <p className="font-medium text-neutral-900">{option.label}</p>
                <p className="text-xs text-neutral-500 mt-1">
                  {option.description}
                </p>
              </button>
            ))}
          </div>
          {selectedPriority === 'urgent' && (
            <p className="mt-2 text-sm text-warning-600">
              If urgent, we'll contact you directly. Please make sure your phone
              number is in your profile.
            </p>
          )}
        </div>

        {/* Attachments */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-3">
            Attachments
          </label>
          <div
            className={cn(
              'border-2 border-dashed rounded-lg p-6 text-center transition-colors',
              files.length > 0
                ? 'border-neutral-300 bg-neutral-50'
                : 'border-neutral-200 hover:border-neutral-300'
            )}
          >
            <input
              type="file"
              id="file-upload"
              multiple
              onChange={handleFileChange}
              accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.csv,.mp4"
              className="hidden"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer inline-flex flex-col items-center"
            >
              <Upload className="h-8 w-8 text-neutral-400 mb-2" />
              <span className="text-sm text-neutral-600">
                Drag and drop files here, or{' '}
                <span className="text-brand-600 font-medium">browse</span>
              </span>
              <span className="text-xs text-neutral-400 mt-1">
                PNG, JPG, PDF, TXT, CSV, MP4 · Max 25 MB · Up to 5 files
              </span>
            </label>
          </div>

          {files.length > 0 && (
            <ul className="mt-4 space-y-2">
              {files.map((file, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-neutral-400" />
                    <div>
                      <p className="text-sm font-medium text-neutral-700 truncate max-w-xs">
                        {file.name}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="p-1 text-neutral-400 hover:text-neutral-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex gap-4 pt-4">
          <Button type="submit" loading={isSubmitting} className="flex-1">
            Submit ticket
          </Button>
          <Link to="/tickets">
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
