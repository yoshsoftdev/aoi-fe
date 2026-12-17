import { Activity, Target, GitBranch, Bell, Pencil, Zap, Clock } from 'lucide-react'
import type { NodePaletteItem } from '@/types/workflow-builder'

const NODE_PALETTE: NodePaletteItem[] = [
  {
    type: 'trigger',
    subType: 'start',
    label: 'Mulai',
    description: 'Berjalan terus selama workflow aktif',
    icon: 'activity',
  },
  {
    type: 'trigger',
    subType: 'parameter-changed',
    label: 'Parameter Berubah',
    description: 'Jalan saat nilai parameter berubah',
    icon: 'activity',
  },
  {
    type: 'trigger',
    subType: 'setpoint-changed',
    label: 'Set-Point Berubah',
    description: 'Jalan saat set-point diubah',
    icon: 'target',
  },
  {
    type: 'condition',
    subType: 'if-condition',
    label: 'Kondisi JIKA',
    description: 'Cabang berdasarkan perbandingan nilai',
    icon: 'git-branch',
  },
  {
    type: 'condition',
    subType: 'time-window',
    label: 'Rentang Waktu',
    description: 'Cek apakah waktu sekarang di dalam rentang',
    icon: 'clock',
  },
  {
    type: 'condition',
    subType: 'parameter-status',
    label: 'Status Parameter',
    description: 'Cek parameter online atau offline',
    icon: 'activity',
  },
  {
    type: 'action',
    subType: 'alarm-notification',
    label: 'Notifikasi Alarm',
    description: 'Kirim notifikasi alarm',
    icon: 'bell',
  },
  {
    type: 'action',
    subType: 'write-dynamic',
    label: 'Tulis Nilai',
    description: 'Tulis nilai ke parameter atau set-point',
    icon: 'pencil',
  },
  {
    type: 'action',
    subType: 'trigger-preset',
    label: 'Jalankan Preset',
    description: 'Jalankan aksi preset yang sudah ada',
    icon: 'zap',
  },
  {
    type: 'timer',
    subType: 'delay',
    label: 'Timer',
    description: 'Tunggu sebelum lanjut ke node berikutnya',
    icon: 'clock',
  },
]

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  activity: Activity,
  target: Target,
  'git-branch': GitBranch,
  bell: Bell,
  pencil: Pencil,
  zap: Zap,
  clock: Clock,
}

const sectionColors: Record<string, { bg: string; border: string; dot: string }> = {
  trigger: {
    bg: 'bg-primary/10',
    border: 'border-primary/20 hover:border-primary/50',
    dot: 'bg-primary',
  },
  condition: {
    bg: 'bg-accent/10',
    border: 'border-accent/20 hover:border-accent/50',
    dot: 'bg-accent',
  },
  action: {
    bg: 'bg-success/10',
    border: 'border-success/20 hover:border-success/50',
    dot: 'bg-success',
  },
  timer: {
    bg: 'bg-warning/10',
    border: 'border-warning/20 hover:border-warning/50',
    dot: 'bg-warning',
  },
}

const sectionLabels: Record<string, string> = {
  trigger: 'Pemicu',
  condition: 'Kondisi',
  action: 'Aksi',
  timer: 'Timer',
}

function PaletteCard({ item, onAdd }: { item: NodePaletteItem; onAdd: (item: NodePaletteItem) => void }) {
  const Icon = iconMap[item.icon] || Activity
  const colors = sectionColors[item.type]

  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow-type', item.type)
    event.dataTransfer.setData('application/reactflow-subtype', item.subType)
    event.dataTransfer.setData('application/reactflow-label', item.label)
    event.dataTransfer.setData('application/reactflow-description', item.description)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onClick={() => onAdd(item)}
      title="Klik untuk menambah, atau seret ke kanvas"
      aria-label={`Tambah node ${item.label}`}
      className={`flex w-full cursor-grab items-center gap-3 rounded-lg border p-3 text-left transition-all duration-200 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${colors.border} ${colors.bg} hover:shadow-md`}
    >
      <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md ${colors.bg}`}>
        <Icon className="h-4 w-4 text-foreground" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{item.label}</p>
        <p className="truncate text-xs text-muted-foreground">{item.description}</p>
      </div>
    </button>
  )
}

export function NodePalette({ onAdd }: { onAdd: (item: NodePaletteItem) => void }) {
  const grouped = NODE_PALETTE.reduce(
    (acc, item) => {
      if (!acc[item.type]) acc[item.type] = []
      acc[item.type].push(item)
      return acc
    },
    {} as Record<string, NodePaletteItem[]>
  )

  return (
    <aside className="flex h-full w-[260px] flex-shrink-0 flex-col border-r border-border bg-card">
      <div className="border-b border-border px-4 py-4">
        <h1 className="text-lg font-bold text-foreground">Workflow Builder</h1>
        <p className="mt-0.5 text-xs text-muted-foreground">Klik atau seret node ke kanvas</p>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="space-y-6">
          {(['trigger', 'condition', 'action', 'timer'] as const).map((type) => (
            <div key={type}>
              <div className="mb-2 flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${sectionColors[type].dot}`} />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {sectionLabels[type]}
                </h2>
              </div>
              <div className="space-y-2">
                {grouped[type]?.map((item) => (
                  <PaletteCard key={item.subType} item={item} onAdd={onAdd} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
