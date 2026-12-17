import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, X, Clock } from 'lucide-react'
import { useAlarms } from '@/hooks/useAlarms'

const severityStyle: Record<string, { label: string; box: string; icon: string }> = {
  critical: { label: 'Kritis', box: 'bg-danger/10 border-danger/30', icon: 'text-danger' },
  warning: { label: 'Peringatan', box: 'bg-warning/10 border-warning/30', icon: 'text-warning' },
  info: { label: 'Info', box: 'bg-primary/10 border-primary/30', icon: 'text-primary' },
}

const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) {
    return `${diffSecs} detik yang lalu`
  } else if (diffMins < 60) {
    return `${diffMins} menit yang lalu`
  } else if (diffHours < 24) {
    return `${diffHours} jam yang lalu`
  } else {
    return `${diffDays} hari yang lalu`
  }
}

export function AlarmList() {
  const { alarms, isLoading, deleteAlarm } = useAlarms()

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Alarm Aktif</CardTitle>
          <CardDescription>Memuat alarm…</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (alarms.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-success" aria-hidden="true" />
            Alarm Aktif
          </CardTitle>
          <CardDescription>Tidak ada alarm aktif</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-danger" aria-hidden="true" />
          Alarm Aktif
          <Badge variant="destructive" className="ml-2">
            {alarms.length}
          </Badge>
        </CardTitle>
        <CardDescription>Daftar alarm yang sedang aktif</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alarms.map((alarm) => {
            const sev = severityStyle[alarm.severity || 'info'] || severityStyle.info
            return (
            <div
              key={alarm.id}
              className={`flex items-start justify-between p-3 border rounded-lg ${sev.box}`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className={`h-4 w-4 ${sev.icon}`} aria-hidden="true" />
                  <span className="font-semibold text-foreground">{alarm.alarm_title || alarm.workflow_name}</span>
                  <Badge variant="outline" className="text-[10px]">{sev.label}</Badge>
                </div>
                <p className="text-sm text-foreground/90 mb-2 break-words">{alarm.alarm_message}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {alarm.alarm_title && <span>Workflow: {alarm.workflow_name}</span>}
                  {alarm.parameter_name && (
                    <span>Parameter: {alarm.parameter_name}</span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatTimeAgo(alarm.triggered_at)}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteAlarm(alarm.id)}
                aria-label={`Hapus alarm ${alarm.workflow_name}`}
                className="text-danger hover:text-danger hover:bg-danger/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

