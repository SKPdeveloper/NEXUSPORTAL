import { type ReactNode, useEffect, useRef } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as VisuallyHidden from '@radix-ui/react-visually-hidden'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children: ReactNode
  side?: 'left' | 'right'
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  side = 'right',
  size = 'md',
}: DrawerProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-2xl',
  }

  const sides = {
    left: 'left-0 data-[state=open]:animate-slide-in-left data-[state=closed]:animate-slide-out-left',
    right:
      'right-0 data-[state=open]:animate-slide-in-right data-[state=closed]:animate-slide-out-right',
  }

  // Focus management
  useEffect(() => {
    if (open && headingRef.current) {
      headingRef.current.focus()
    }
  }, [open])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fade-in" />
        <Dialog.Content
          className={cn(
            'fixed top-0 h-full w-full bg-white shadow-xl z-50',
            'focus:outline-none flex flex-col',
            sizes[size],
            sides[side]
          )}
          style={{
            animation: open
              ? side === 'right'
                ? 'slideInRight 0.3s ease-out'
                : 'slideInLeft 0.3s ease-out'
              : undefined,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
            <div>
              {title ? (
                <Dialog.Title
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-lg font-semibold text-neutral-900 focus:outline-none"
                >
                  {title}
                </Dialog.Title>
              ) : (
                <VisuallyHidden.Root asChild>
                  <Dialog.Title>Panel</Dialog.Title>
                </VisuallyHidden.Root>
              )}
              {description ? (
                <Dialog.Description className="text-sm text-neutral-500 mt-0.5">
                  {description}
                </Dialog.Description>
              ) : (
                <VisuallyHidden.Root asChild>
                  <Dialog.Description>Panel content</Dialog.Description>
                </VisuallyHidden.Root>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                className="p-2 -mr-2 rounded-md text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>

      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        @keyframes slideInLeft {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>
    </Dialog.Root>
  )
}
