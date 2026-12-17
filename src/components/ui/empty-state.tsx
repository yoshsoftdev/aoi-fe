import * as React from 'react'
import { Inbox, type LucideIcon } from 'lucide-react'
import { Card, CardContent } from './card'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  title: string
  description?: React.ReactNode
  icon?: LucideIcon
  action?: React.ReactNode
  /** Render without the surrounding Card, for use inside an existing card. */
  plain?: boolean
  className?: string
}

// The one empty-state pattern for the app (UI_CONTRACT §3.2).
export function EmptyState({ title, description, icon: Icon = Inbox, action, plain, className }: EmptyStateProps) {
  const body = (
    <div className={cn('flex flex-col items-center justify-center gap-2 px-6 py-12 text-center', className)}>
      <Icon className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
      <p className="font-medium text-foreground">{title}</p>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
  return plain ? body : <Card><CardContent className="p-0">{body}</CardContent></Card>
}
