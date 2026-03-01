import ReactDatePicker from 'react-datepicker'
import { enUS } from 'date-fns/locale'
import { CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'
import 'react-datepicker/dist/react-datepicker.css'

interface DatePickerProps {
  label?: string
  value: Date | null
  onChange: (date: Date | null) => void
  placeholder?: string
  minDate?: Date
  maxDate?: Date
  disabled?: boolean
  className?: string
  hint?: string
}

export function DatePicker({
  label,
  value,
  onChange,
  placeholder = 'Select date',
  minDate,
  maxDate,
  disabled,
  className,
  hint,
}: DatePickerProps) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-neutral-700 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <ReactDatePicker
          selected={value}
          onChange={onChange}
          locale={enUS}
          dateFormat="MMM d, yyyy"
          placeholderText={placeholder}
          minDate={minDate}
          maxDate={maxDate}
          disabled={disabled}
          className={cn(
            'w-full px-3 py-2.5 pl-10 border border-neutral-300 rounded-lg',
            'focus:ring-2 focus:ring-brand-500 focus:border-transparent',
            'text-sm text-neutral-900 placeholder:text-neutral-400',
            'disabled:bg-neutral-50 disabled:text-neutral-500',
            'transition-colors'
          )}
          calendarClassName="!font-sans"
          showPopperArrow={false}
          popperClassName="!z-50"
        />
        <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
      </div>
      {hint && (
        <p className="mt-1 text-xs text-neutral-500">{hint}</p>
      )}
    </div>
  )
}
