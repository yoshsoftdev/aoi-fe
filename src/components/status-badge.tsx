import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: 'online' | 'offline' | 'error' | 'connecting'
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants = {
    online: { label: 'Online', className: 'bg-success/10 text-success border-success/30' },
    connecting: { label: 'Connecting', className: 'bg-warning/10 text-warning border-warning/30' },
    offline: { label: 'Offline', className: 'bg-muted text-muted-foreground border-border' },
    error: { label: 'Error', className: 'bg-danger/10 text-danger border-danger/30' },
  }

  const { label, className: statusClassName } = variants[status] || variants.offline

  return (
    <Badge variant="outline" className={cn(statusClassName, className)}>
      {label}
    </Badge>
  )
}

