import * as React from 'react'
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Toast {
  id: string
  title: string
  message: string
  type?: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  action?: { label: string; onClick: () => void }
  /** A new toast with the same key replaces the old one instead of stacking. */
  key?: string
}

interface ToastProps {
  toast: Toast
  onClose: (id: string) => void
}

const ToastItem = ({ toast, onClose }: ToastProps) => {
  const [isVisible, setIsVisible] = React.useState(true)

  // Only auto-close if duration is explicitly set and not 0
  // If duration is 0 or undefined, notification stays until manually closed
  React.useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(() => onClose(toast.id), 300) // Wait for animation
      }, toast.duration)

      return () => clearTimeout(timer)
    }
  }, [toast.id, toast.duration, onClose])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(() => onClose(toast.id), 300)
  }

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  }

  const colors = {
    success: 'border-success/50 [&>svg]:text-success',
    error: 'border-danger/60 [&>svg]:text-danger',
    warning: 'border-warning/50 [&>svg]:text-warning',
    info: 'border-info/50 [&>svg]:text-info',
  }

  const Icon = icons[toast.type || 'info']

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-lg transition-[opacity,transform] duration-300 motion-reduce:transition-none',
        colors[toast.type || 'info'],
        isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
      )}
    >
      <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm">{toast.title}</div>
        <div className="text-sm mt-1 text-muted-foreground whitespace-pre-line break-words">{toast.message}</div>
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action!.onClick()
              handleClose()
            }}
            className="mt-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={handleClose}
        aria-label="Tutup notifikasi"
        className="flex-shrink-0 rounded-md p-1 hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

interface ToastContainerProps {
  toasts: Toast[]
  onClose: (id: string) => void
}

export const ToastContainer = ({ toasts, onClose }: ToastContainerProps) => {
  // Always mounted: screen readers only announce changes inside a live region that already exists.
  return (
    <div
      aria-live="polite"
      aria-label="Notifikasi"
      role="region"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onClose={onClose} />
        </div>
      ))}
    </div>
  )
}

