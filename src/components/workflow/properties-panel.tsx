import type { Node } from 'reactflow'
import { Activity, Target, GitBranch, Bell, Pencil, Zap, Clock, X, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Parameter } from '@/types/parameter'
import type { SetPoint } from '@/services/setPointService'
import type { TriggerNodeData, ConditionNodeData, ActionNodeData, TimerNodeData } from '@/types/workflow-builder'

const OPERATORS = ['>', '<', '>=', '<=', '==', '!='] as const

interface PropertiesPanelProps {
  selectedNode: Node | null
  onNodeChange: (id: string, data: Record<string, unknown>) => void
  onClose: () => void
  onDelete: (id: string) => void
  parameters?: Parameter[]
  setPoints?: SetPoint[]
  cleanParameters?: Parameter[]
  writeParameters?: Parameter[]
  presetParameters?: Parameter[]
}

export function PropertiesPanel({
  selectedNode,
  onNodeChange,
  onClose,
  onDelete,
  parameters = [],
  setPoints = [],
  cleanParameters = [],
  writeParameters = [],
  presetParameters = [],
}: PropertiesPanelProps) {
  if (!selectedNode) {
    return (
      <aside className="flex h-full w-[320px] flex-shrink-0 flex-col border-l border-border bg-card">
        <div className="border-b border-border px-4 py-4">
          <h2 className="text-sm font-semibold text-foreground">Properti</h2>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center px-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
            <Activity className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Pilih node di kanvas untuk melihat dan mengubah isinya. Tambah node dengan klik atau seret dari panel kiri.
          </p>
        </div>
      </aside>
    )
  }

  const data = selectedNode.data as Record<string, unknown>
  const nodeType = selectedNode.type as string

  const handleChange = (key: string, value: unknown) => {
    onNodeChange(selectedNode.id, { ...data, [key]: value })
  }

  const handleTriggerTypeChange = (val: string) => {
    const isStartTrigger = val === 'start'
    onNodeChange(selectedNode.id, {
      ...data,
      triggerType: val,
      label: val === 'start' ? 'Mulai' : val === 'parameter-changed' ? 'Parameter Berubah' : 'Set-Point Berubah',
      description:
        val === 'start'
          ? 'Berjalan terus selama workflow aktif'
          : val === 'parameter-changed'
          ? 'Jalan saat nilai parameter berubah'
          : 'Jalan saat set-point diubah',
      parameter: isStartTrigger ? undefined : '',
      setpoint: isStartTrigger ? undefined : '',
      source_id: isStartTrigger ? 0 : undefined,
    })
  }

  const handleLeftSourceTypeChange = (val: string) => {
    onNodeChange(selectedNode.id, {
      ...data,
      leftSourceType: val,
      leftValue: '',
      leftSourceId: undefined,
    })
  }

  const handleRightValueTypeChange = (val: string) => {
    onNodeChange(selectedNode.id, {
      ...data,
      rightValueType: val,
      rightValue: '',
      rightSourceId: undefined,
    })
  }

  const handleActionTypeChange = (val: string) => {
    onNodeChange(selectedNode.id, {
      ...data,
      actionType: val,
      label:
        val === 'alarm-notification'
          ? 'Notifikasi Alarm'
          : val === 'write-dynamic'
            ? 'Tulis Nilai'
            : 'Jalankan Preset',
      description:
        val === 'alarm-notification'
          ? 'Kirim notifikasi alarm'
          : val === 'write-dynamic'
            ? 'Tulis nilai ke parameter atau set-point'
            : 'Jalankan aksi preset yang sudah ada',
      alarmTitle: '',
      alarmSeverity: 'info',
      alarmMessage: '',
      targetParameter: '',
      targetType: 'parameter',
      targetSetPoint: '',
      targetId: undefined,
      targetSetPointId: undefined,
      valueSource: undefined,
      staticValue: '',
      sourceSetpoint: '',
      sourceSetpointId: undefined,
      presetName: '',
      presetId: undefined,
    })
  }

  const handleValueSourceChange = (val: string) => {
    onNodeChange(selectedNode.id, {
      ...data,
      valueSource: val,
      staticValue: '',
      sourceSetpoint: '',
      sourceSetpointId: undefined,
    })
  }

  const actionIcons: Record<string, React.ReactNode> = {
    'alarm-notification': <Bell className="h-4 w-4" />,
    'write-dynamic': <Pencil className="h-4 w-4" />,
    'trigger-preset': <Zap className="h-4 w-4" />,
  }

  const actionColors: Record<string, string> = {
    'alarm-notification': 'hsl(0 72% 51%)',
    'write-dynamic': 'hsl(142 71% 45%)',
    // Match Trigger Preset action node color
    'trigger-preset': 'hsl(142 71% 50%)',
  }

  const headerConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
    trigger: {
      color: 'hsl(207 90% 54%)',
      icon:
        (data.triggerType as string) === 'start' || (data.triggerType as string) === 'parameter-changed' ? (
          <Activity className="h-4 w-4" />
        ) : (
          <Target className="h-4 w-4" />
        ),
      label: 'Pemicu',
    },
    condition: {
      color: 'hsl(38 92% 50%)',
      icon: <GitBranch className="h-4 w-4" />,
      label: 'Kondisi',
    },
    // Match Timer node color
    timer: {
      color: 'hsl(270 80% 60%)',
      icon: <Clock className="h-4 w-4" />,
      label: 'Timer',
    },
    action: {
      color: actionColors[(data.actionType as string) || 'alarm-notification'],
      icon: actionIcons[(data.actionType as string) || 'alarm-notification'],
      label:
        (data.actionType as string) === 'alarm-notification'
          ? 'Notifikasi Alarm'
          : (data.actionType as string) === 'write-dynamic'
            ? 'Tulis Nilai'
            : (data.actionType as string) === 'trigger-preset'
              ? 'Jalankan Preset'
              : 'Aksi',
    },
  }

  const header = headerConfig[nodeType] || headerConfig.trigger

  const triggerType = (data.triggerType as string) || 'parameter-changed'
  const isStartTrigger = triggerType === 'start'
  const isParameterTrigger = triggerType === 'parameter-changed'

  const leftSourceType = (data.leftSourceType as string) || 'parameter'
  const rightValueType = (data.rightValueType as string) || 'static'
  const actionTargetType = (data.targetType as string) || 'parameter'

  const leftItems = leftSourceType === 'parameter' ? cleanParameters : setPoints
  const rightItems = setPoints

  return (
    <aside className="flex h-full w-[320px] flex-shrink-0 flex-col border-l border-border bg-card">
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ background: header.color }}
      >
        <div className="flex items-center gap-2 text-white">
          {header.icon}
          <span className="text-sm font-semibold">{header.label}</span>
        </div>
        <button
          onClick={onClose}
          className="rounded p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Tutup panel properti"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div key={selectedNode.id} className="flex-1 overflow-y-auto px-4 py-4">
        <div className="space-y-4">
          {/* Common fields */}
          <div className="space-y-2">
            <Label htmlFor="node-label" className="text-xs text-muted-foreground">
              Label
            </Label>
            <Input
              id="node-label"
              value={(data.label as string) || ''}
              onChange={(e) => handleChange('label', e.target.value)}
              className="border-border bg-secondary text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="node-description" className="text-xs text-muted-foreground">
              Deskripsi
            </Label>
            <Input
              id="node-description"
              value={(data.description as string) || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              className="border-border bg-secondary text-foreground"
            />
          </div>

          <div className="h-px bg-border" />

          {/* ============ TRIGGER FIELDS ============ */}
          {nodeType === 'trigger' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="wf-field-1" className="text-xs text-muted-foreground">Jenis Pemicu</Label>
                <Select value={triggerType} onValueChange={handleTriggerTypeChange}>
                  <SelectTrigger id="wf-field-1" className="border-border bg-secondary text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="start">Mulai</SelectItem>
                    <SelectItem value="parameter-changed">Parameter Berubah</SelectItem>
                    <SelectItem value="setpoint-changed">Set-Point Berubah</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {!isStartTrigger && (
                <div className="space-y-2">
                  <Label htmlFor="wf-field-2" className="text-xs text-muted-foreground">
                    {isParameterTrigger ? 'Parameter' : 'Set-Point'}
                  </Label>
                  <Select
                    value={
                      isParameterTrigger
                        ? String((data.parameter as string) || '')
                        : String((data.setpoint as string) || '')
                    }
                    onValueChange={(val) => {
                      const sourceId = isParameterTrigger
                        ? cleanParameters.find((p) => String(p.id) === val)?.id
                        : setPoints.find((sp) => String(sp.id) === val)?.id

                      // Update both fields in a single call
                      onNodeChange(selectedNode.id, {
                        ...data,
                        [isParameterTrigger ? 'parameter' : 'setpoint']: val,
                        source_id: sourceId,
                      })
                    }}
                  >
                    <SelectTrigger id="wf-field-2" className="border-border bg-secondary text-foreground">
                      <SelectValue
                        placeholder={`Pilih ${isParameterTrigger ? 'parameter' : 'set-point'}...`}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {(isParameterTrigger ? cleanParameters : setPoints).length === 0 && (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          Belum ada {isParameterTrigger ? 'parameter' : 'set-point'}
                        </div>
                      )}
                      {(isParameterTrigger ? cleanParameters : setPoints).map((item) => (
                        <SelectItem key={item.id} value={String(item.id)}>
                          {isParameterTrigger
                            ? (item as Parameter).nama
                            : (item as SetPoint).name}
                          {isParameterTrigger && (item as Parameter).unit && ` (${(item as Parameter).unit})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {(isParameterTrigger ? cleanParameters : setPoints).length === 0 && (
                    <p className="rounded-md border border-warning/40 bg-warning/10 p-2 text-xs text-foreground">
                      {isParameterTrigger
                        ? 'Belum ada parameter. Buat dulu lewat menu Read Parameter (Koneksi → Uji → Pemetaan → Simpan Parameter), lalu kembali ke sini.'
                        : 'Belum ada set-point. Buat dulu lewat menu Set-Point, lalu kembali ke sini.'}
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {/* ============ CONDITION (IF) FIELDS ============ */}
          {nodeType === 'condition' && (
            <>
              {/* Condition Type */}
              <div className="space-y-2">
                <Label htmlFor="wf-field-3" className="text-xs text-muted-foreground">Jenis Kondisi</Label>
                <Select
                  value={(data.conditionType as string) || 'comparison'}
                  onValueChange={(val) => {
                    if (val === 'time_window') {
                      handleChange('conditionType', 'time_window')
                      handleChange('timeWindow', {
                        startTime: '08:00',
                        endTime: '17:00',
                        days: [],
                      })
                    } else if (val === 'parameter_status') {
                      handleChange('conditionType', 'parameter_status')
                      handleChange('statusSourceId', undefined)
                      handleChange('statusValue', 'offline')
                    } else {
                      handleChange('conditionType', 'comparison')
                      handleChange('leftSourceType', 'parameter')
                      handleChange('leftValue', '')
                      handleChange('operator', '>')
                      handleChange('rightValueType', 'static')
                      handleChange('rightValue', '')
                    }
                  }}
                >
                  <SelectTrigger id="wf-field-3" className="border-border bg-secondary text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="comparison">Perbandingan Nilai</SelectItem>
                    <SelectItem value="time_window">Rentang Waktu</SelectItem>
                    <SelectItem value="parameter_status">Status Parameter</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(data.conditionType as string) === 'time_window' ? (
                <>
                  {/* Time Window Configuration */}
                  <div className="space-y-2">
                    <Label htmlFor="start-time" className="text-xs text-muted-foreground">
                      Jam Mulai (JJ:MM)
                    </Label>
                    <Input
                      id="start-time"
                      type="time"
                      value={(data.timeWindow as any)?.startTime || '08:00'}
                      onChange={(e) =>
                        handleChange('timeWindow', {
                          ...(data.timeWindow as any),
                          startTime: e.target.value,
                        })
                      }
                      className="border-border bg-secondary text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-time" className="text-xs text-muted-foreground">
                      Jam Selesai (JJ:MM)
                    </Label>
                    <Input
                      id="end-time"
                      type="time"
                      value={(data.timeWindow as any)?.endTime || '17:00'}
                      onChange={(e) =>
                        handleChange('timeWindow', {
                          ...(data.timeWindow as any),
                          endTime: e.target.value,
                        })
                      }
                      className="border-border bg-secondary text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Hari (opsional)</p>
                    <div className="space-y-2">
                      {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => (
                        <div key={day} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`day-${day}`}
                            checked={(data.timeWindow as any)?.days?.includes(day) || false}
                            onChange={(e) => {
                              const currentDays = (data.timeWindow as any)?.days || []
                              const newDays = e.target.checked
                                ? [...currentDays, day]
                                : currentDays.filter((d: string) => d !== day)
                              handleChange('timeWindow', {
                                ...(data.timeWindow as any),
                                days: newDays,
                              })
                            }}
                            className="h-4 w-4 rounded border-border"
                          />
                          <Label htmlFor={`day-${day}`} className="text-xs text-foreground capitalize">
                            {({ mon: 'Sen', tue: 'Sel', wed: 'Rab', thu: 'Kam', fri: 'Jum', sat: 'Sab', sun: 'Min' } as Record<string, string>)[day]}
                          </Label>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Kosongkan untuk semua hari
                    </p>
                  </div>
                </>
              ) : (data.conditionType as string) === 'parameter_status' ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="wf-field-4" className="text-xs text-muted-foreground">Parameter</Label>
                    <Select
                      value={String((data.statusSourceId as number | undefined) || '')}
                      onValueChange={(val) => {
                        const sourceId = cleanParameters.find((p) => String(p.id) === val)?.id
                        onNodeChange(selectedNode.id, {
                          ...data,
                          statusSourceId: sourceId,
                        })
                      }}
                    >
                      <SelectTrigger id="wf-field-4" className="border-border bg-secondary text-foreground">
                        <SelectValue placeholder="Pilih parameter..." />
                      </SelectTrigger>
                      <SelectContent>
                        {cleanParameters.length === 0 ? (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">Belum ada parameter</div>
                        ) : (
                          cleanParameters.map((p) => (
                            <SelectItem key={p.id} value={String(p.id)}>
                              {p.nama}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wf-field-5" className="text-xs text-muted-foreground">Status</Label>
                    <Select
                      value={(data.statusValue as string) || 'offline'}
                      onValueChange={(val) => handleChange('statusValue', val)}
                    >
                      <SelectTrigger id="wf-field-5" className="border-border bg-secondary text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="online">Online</SelectItem>
                        <SelectItem value="offline">Offline</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <>
                  {/* Left Source Type */}
                  <div className="space-y-2">
                    <Label htmlFor="wf-field-6" className="text-xs text-muted-foreground">Sumber Nilai Kiri</Label>
                    <Select value={leftSourceType} onValueChange={handleLeftSourceTypeChange}>
                      <SelectTrigger id="wf-field-6" className="border-border bg-secondary text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="parameter">Parameter</SelectItem>
                        <SelectItem value="setpoint">Set-Point</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

              {/* Left Value dropdown */}
              <div className="space-y-2">
                <Label htmlFor="wf-field-7" className="text-xs text-muted-foreground">
                  {leftSourceType === 'parameter' ? 'Parameter' : 'Set-Point'}
                </Label>
                <Select
                  value={String((data.leftValue as string) || '')}
                  onValueChange={(val) => {
                    const sourceId =
                      leftSourceType === 'parameter'
                        ? cleanParameters.find((p) => String(p.id) === val)?.id
                        : setPoints.find((sp) => String(sp.id) === val)?.id

                    // Update both fields in a single call
                    onNodeChange(selectedNode.id, {
                      ...data,
                      leftValue: val,
                      leftSourceId: sourceId,
                    })
                  }}
                >
                  <SelectTrigger id="wf-field-7" className="border-border bg-secondary text-foreground">
                    <SelectValue placeholder={`Pilih ${leftSourceType === 'parameter' ? 'parameter' : 'set-point'}...`} />
                  </SelectTrigger>
                  <SelectContent>
                    {leftItems.length === 0 ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        Belum ada {leftSourceType === 'parameter' ? 'parameter' : 'set-point'}
                      </div>
                    ) : (
                      leftItems.map((item) => (
                        <SelectItem key={item.id} value={String(item.id)}>
                          {leftSourceType === 'parameter'
                            ? (item as Parameter).nama
                            : (item as SetPoint).name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Operator */}
              <div className="space-y-2">
                <Label htmlFor="wf-field-8" className="text-xs text-muted-foreground">Operator</Label>
                <Select
                  value={(data.operator as string) || '>'}
                  onValueChange={(val) => handleChange('operator', val)}
                >
                  <SelectTrigger id="wf-field-8" className="border-border bg-secondary text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OPERATORS.map((op) => (
                      <SelectItem key={op} value={op}>
                        {op}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Right Value Type */}
              <div className="space-y-2">
                <Label htmlFor="wf-field-9" className="text-xs text-muted-foreground">Jenis Nilai Kanan</Label>
                <Select value={rightValueType} onValueChange={handleRightValueTypeChange}>
                  <SelectTrigger id="wf-field-9" className="border-border bg-secondary text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="static">Nilai Tetap</SelectItem>
                    <SelectItem value="setpoint">Set-Point</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Right Value */}
              <div className="space-y-2">
                <Label htmlFor="wf-field-10" className="text-xs text-muted-foreground">
                  {rightValueType === 'static' ? 'Nilai' : 'Set-Point'}
                </Label>
                {rightValueType === 'static' ? (
                  <Input
                    id="wf-field-10"
                    type="number"
                    value={(data.rightValue as string) || ''}
                    onChange={(e) => handleChange('rightValue', e.target.value)}
                    placeholder="Masukkan nilai..."
                    className="border-border bg-secondary text-foreground"
                  />
                ) : (
                  <Select
                    value={String((data.rightValue as string) || '')}
                    onValueChange={(val) => {
                      const sourceId = setPoints.find((sp) => String(sp.id) === val)?.id
                      // Update both fields in a single call
                      onNodeChange(selectedNode.id, {
                        ...data,
                        rightValue: val,
                        rightSourceId: sourceId,
                      })
                    }}
                  >
                    <SelectTrigger id="wf-field-10" className="border-border bg-secondary text-foreground">
                      <SelectValue placeholder="Pilih set-point..." />
                    </SelectTrigger>
                    <SelectContent>
                      {rightItems.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">Belum ada set-point</div>
                      ) : (
                        rightItems.map((item) => (
                          <SelectItem key={item.id} value={String(item.id)}>
                            {(item as SetPoint).name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
              </div>
                </>
              )}
            </>
          )}

          {/* ============ ACTION FIELDS ============ */}
          {nodeType === 'action' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="wf-field-11" className="text-xs text-muted-foreground">Jenis Aksi</Label>
                <Select
                  value={(data.actionType as string) || 'alarm-notification'}
                  onValueChange={handleActionTypeChange}
                >
                  <SelectTrigger id="wf-field-11" className="border-border bg-secondary text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="alarm-notification">Notifikasi Alarm</SelectItem>
                    <SelectItem value="write-dynamic">Tulis Nilai</SelectItem>
                    <SelectItem value="trigger-preset">Jalankan Preset</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="h-px bg-border" />

              {/* Alarm Notification fields */}
              {(data.actionType as string) === 'alarm-notification' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="alarm-title" className="text-xs text-muted-foreground">
                      Judul Alarm
                    </Label>
                    <Input
                      id="alarm-title"
                      value={(data.alarmTitle as string) || ''}
                      onChange={(e) => handleChange('alarmTitle', e.target.value)}
                      placeholder="Contoh: Suhu tangki terlalu tinggi"
                      className="border-border bg-secondary text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wf-field-12" className="text-xs text-muted-foreground">Tingkat Keparahan</Label>
                    <Select
                      value={(data.alarmSeverity as string) || ''}
                      onValueChange={(val) => handleChange('alarmSeverity', val)}
                    >
                      <SelectTrigger id="wf-field-12" className="border-border bg-secondary text-foreground">
                        <SelectValue placeholder="Pilih tingkat..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="info">Info</SelectItem>
                        <SelectItem value="warning">Peringatan</SelectItem>
                        <SelectItem value="critical">Kritis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="alarm-message" className="text-xs text-muted-foreground">
                      Pesan
                    </Label>
                    <Textarea
                      id="alarm-message"
                      value={(data.alarmMessage as string) || ''}
                      onChange={(e) => handleChange('alarmMessage', e.target.value)}
                      placeholder="Pesan yang tampil di notifikasi..."
                      rows={3}
                      className="border-border bg-secondary text-foreground"
                    />
                  </div>
                </>
              )}

              {/* Write Dynamic Value fields */}
              {(data.actionType as string) === 'write-dynamic' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="wf-field-13" className="text-xs text-muted-foreground">Jenis Target</Label>
                    <Select
                      value={actionTargetType}
                      onValueChange={(val) => {
                        onNodeChange(selectedNode.id, {
                          ...data,
                          targetType: val,
                          targetParameter: '',
                          targetSetPoint: '',
                          targetId: undefined,
                          targetSetPointId: undefined,
                        })
                      }}
                    >
                      <SelectTrigger id="wf-field-13" className="border-border bg-secondary text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="parameter">Parameter</SelectItem>
                        <SelectItem value="setpoint">Set-Point</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="wf-field-14" className="text-xs text-muted-foreground">
                      {actionTargetType === 'setpoint' ? 'Set-Point Tujuan' : 'Parameter Tujuan'}
                    </Label>
                    <Select
                      value={String(
                        actionTargetType === 'setpoint'
                          ? ((data.targetSetPoint as string) || '')
                          : ((data.targetParameter as string) || '')
                      )}
                      onValueChange={(val) => {
                        if (actionTargetType === 'setpoint') {
                          const targetSetPointId = setPoints.find((sp) => String(sp.id) === val)?.id
                          onNodeChange(selectedNode.id, {
                            ...data,
                            targetSetPoint: val,
                            targetSetPointId,
                            targetId: targetSetPointId,
                          })
                        } else {
                          const targetId = writeParameters.find((p) => String(p.id) === val)?.id
                          onNodeChange(selectedNode.id, {
                            ...data,
                            targetParameter: val,
                            targetId,
                          })
                        }
                      }}
                    >
                      <SelectTrigger id="wf-field-14" className="border-border bg-secondary text-foreground">
                        <SelectValue placeholder="Pilih tujuan..." />
                      </SelectTrigger>
                      <SelectContent>
                        {(actionTargetType === 'setpoint' ? setPoints.length : writeParameters.length) === 0 ? (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">
                            {actionTargetType === 'setpoint'
                              ? 'Belum ada set-point'
                              : 'Belum ada parameter yang bisa ditulis'}
                          </div>
                        ) : (
                          actionTargetType === 'setpoint'
                            ? setPoints.map((sp) => (
                                <SelectItem key={sp.id} value={String(sp.id)}>
                                  {sp.name} {sp.unit && `(${sp.unit})`}
                                </SelectItem>
                              ))
                            : writeParameters.map((p) => (
                                <SelectItem key={p.id} value={String(p.id)}>
                                  {p.nama} {p.unit && `(${p.unit})`}
                                </SelectItem>
                              ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wf-field-15" className="text-xs text-muted-foreground">Sumber Nilai</Label>
                    <Select
                      value={(data.valueSource as string) || ''}
                      onValueChange={handleValueSourceChange}
                    >
                      <SelectTrigger id="wf-field-15" className="border-border bg-secondary text-foreground">
                        <SelectValue placeholder="Pilih sumber..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="static">Nilai Tetap</SelectItem>
                        <SelectItem value="setpoint">Set-Point</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {(data.valueSource as string) === 'static' && (
                    <div className="space-y-2">
                      <Label htmlFor="static-value" className="text-xs text-muted-foreground">
                        Nilai Tetap
                      </Label>
                      <Input
                        id="static-value"
                        type="number"
                        value={(data.staticValue as string) || ''}
                        onChange={(e) => handleChange('staticValue', e.target.value)}
                        placeholder="Enter value..."
                        className="border-border bg-secondary text-foreground"
                      />
                    </div>
                  )}
                  {(data.valueSource as string) === 'setpoint' && (
                    <div className="space-y-2">
                      <Label htmlFor="wf-field-16" className="text-xs text-muted-foreground">Set-Point</Label>
                      <Select
                        value={String((data.sourceSetpoint as string) || '')}
                        onValueChange={(val) => {
                          const sourceId = setPoints.find((sp) => String(sp.id) === val)?.id
                          // Update both fields in a single call
                          onNodeChange(selectedNode.id, {
                            ...data,
                            sourceSetpoint: val,
                            sourceSetpointId: sourceId,
                          })
                        }}
                      >
                        <SelectTrigger id="wf-field-16" className="border-border bg-secondary text-foreground">
                          <SelectValue placeholder="Select set-point..." />
                        </SelectTrigger>
                        <SelectContent>
                          {setPoints.length === 0 ? (
                            <div className="px-2 py-1.5 text-sm text-muted-foreground">No set-points available</div>
                          ) : (
                            setPoints.map((sp) => (
                              <SelectItem key={sp.id} value={String(sp.id)}>
                                {sp.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              )}

              {/* Trigger Preset fields */}
              {(data.actionType as string) === 'trigger-preset' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="wf-field-17" className="text-xs text-muted-foreground">Parameter Preset</Label>
                    <Select
                      value={String((data.presetName as string) || '')}
                      onValueChange={(val) => {
                        const presetId = presetParameters.find((p) => String(p.id) === val)?.id
                        // Update both fields in a single call
                        onNodeChange(selectedNode.id, {
                          ...data,
                          presetName: val,
                          presetId: presetId,
                        })
                      }}
                    >
                      <SelectTrigger id="wf-field-17" className="border-border bg-secondary text-foreground">
                        <SelectValue placeholder="Pilih preset..." />
                      </SelectTrigger>
                      <SelectContent>
                        {presetParameters.length === 0 ? (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">Belum ada parameter preset</div>
                        ) : (
                          presetParameters.map((p) => (
                            <SelectItem key={p.id} value={String(p.id)}>
                              {p.nama} {p.unit && `(${p.unit})`}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="h-px bg-border" />
              <div className="space-y-2">
                <Label className="text-xs font-medium text-foreground">Retry jika gagal</Label>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  Tambahan percobaan setelah kegagalan pertama. &quot;Jalankan action di atas lagi&quot; hanya berlaku jika node ini
                  terhubung langsung di bawah Action lain (rantai THEN), bukan di bawah IF/Timer.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="retry-count" className="text-xs text-muted-foreground">
                  Percobaan tambahan (0–20)
                </Label>
                <Input
                  id="retry-count"
                  type="number"
                  min={0}
                  max={20}
                  value={Number((data.retry_count as number) ?? 0)}
                  onChange={(e) => {
                    const n = Math.min(20, Math.max(0, parseInt(e.target.value, 10) || 0))
                    handleChange('retry_count', n)
                  }}
                  className="border-border bg-secondary text-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="retry-delay" className="text-xs text-muted-foreground">
                  Jeda antar percobaan (detik)
                </Label>
                <Input
                  id="retry-delay"
                  type="number"
                  min={0}
                  value={Number((data.retry_delay_seconds as number) ?? 0)}
                  onChange={(e) => {
                    const n = Math.max(0, parseInt(e.target.value, 10) || 0)
                    handleChange('retry_delay_seconds', n)
                  }}
                  className="border-border bg-secondary text-foreground"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <Label htmlFor="retry-rerun" className="text-xs text-foreground">Jalankan action di atas lagi</Label>
                  <p className="text-[11px] text-muted-foreground">Sebelum tiap percobaan ulang</p>
                </div>
                <Switch
                  id="retry-rerun"
                  checked={Boolean(data.retry_rerun_previous)}
                  onCheckedChange={(val) => handleChange('retry_rerun_previous', val)}
                />
              </div>
            </>
          )}

          {nodeType === 'timer' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="timer-duration" className="text-xs text-muted-foreground">
                  Durasi
                </Label>
                <Input
                  id="timer-duration"
                  type="number"
                  min="1"
                  value={(data.duration as number) || 0}
                  onChange={(e) => handleChange('duration', parseInt(e.target.value) || 0)}
                  placeholder="Masukkan durasi..."
                  className="border-border bg-secondary text-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wf-field-18" className="text-xs text-muted-foreground">Satuan</Label>
                <Select
                  value={(data.unit as string) || 'seconds'}
                  onValueChange={(val) => handleChange('unit', val)}
                >
                  <SelectTrigger id="wf-field-18" className="border-border bg-secondary text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="seconds">Detik</SelectItem>
                    <SelectItem value="minutes">Menit</SelectItem>
                    <SelectItem value="hours">Jam</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <div className="h-px bg-border" />

          {/* Enable/Disable */}
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="node-enabled" className="text-sm text-foreground">Aktif</Label>
              <p className="text-xs text-muted-foreground">Node dijalankan di workflow</p>
            </div>
            <Switch
              id="node-enabled"
              checked={(data.enabled as boolean) ?? true}
              onCheckedChange={(val) => handleChange('enabled', val)}
            />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => onDelete(selectedNode.id)}
            className="w-full gap-2 border-danger/40 text-danger hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Hapus node
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">Atau tekan Delete / Backspace di kanvas</p>
        </div>
      </div>
    </aside>
  )
}
