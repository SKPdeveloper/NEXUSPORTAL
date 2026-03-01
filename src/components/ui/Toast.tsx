import { useUIStore } from '@/stores/uiStore'
import { cn } from '@/lib/utils'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

export function ToastContainer() {
  const { toasts, removeToast } = useUIStore()

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full"
      role="region"
      aria-label="Notifications"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'bg-white rounded-lg shadow-lg border p-4 flex items-start gap-3',
              'ring-1 ring-black/5'
            )}
            role="alert"
            aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          >
            <ToastIcon type={toast.type} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-900">
                {toast.title}
              </p>
              {toast.message && (
                <p className="text-sm text-neutral-500 mt-0.5">
                  {toast.message}
                </p>
              )}
              {toast.action && (
                <button
                  onClick={toast.action.onClick}
                  className="text-sm font-medium text-brand-600 hover:text-brand-700 mt-1"
                >
                  {toast.action.label}
                </button>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 -mr-1 text-neutral-400 hover:text-neutral-600 rounded transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function ToastIcon({ type }: { type: 'success' | 'error' | 'warning' | 'info' }) {
  const icons = {
    success: <CheckCircle className="h-5 w-5 text-success-500" />,
    error: <XCircle className="h-5 w-5 text-danger-500" />,
    warning: <AlertCircle className="h-5 w-5 text-warning-500" />,
    info: <Info className="h-5 w-5 text-brand-500" />,
  }

  return icons[type]
}
