import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helper?: string
  charCount?: boolean
  maxLength?: number
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      error,
      helper,
      charCount,
      maxLength,
      value,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name
    const currentLength = typeof value === 'string' ? value.length : 0
    const remaining = maxLength ? maxLength - currentLength : 0

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-neutral-700 mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          value={value}
          maxLength={maxLength}
          className={cn(
            'w-full min-h-[100px] px-3 py-2.5 rounded-lg border bg-white text-neutral-900',
            'placeholder:text-neutral-400',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-neutral-50',
            'transition-colors resize-y',
            error
              ? 'border-danger-500 focus:ring-danger-500'
              : 'border-neutral-300',
            className
          )}
          {...props}
        />
        <div className="flex items-center justify-between mt-1.5">
          {(error || helper) && (
            <p
              className={cn(
                'text-sm',
                error ? 'text-danger-500' : 'text-neutral-500'
              )}
            >
              {error || helper}
            </p>
          )}
          {charCount && maxLength && (
            <p
              className={cn(
                'text-sm ml-auto',
                remaining < 20 ? 'text-danger-500' : 'text-neutral-400'
              )}
            >
              {remaining} characters remaining
            </p>
          )}
        </div>
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'

export { Textarea }
