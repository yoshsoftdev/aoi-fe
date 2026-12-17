import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Connection, ProtocolType } from '@/types'

interface ConnectionFormProps {
  onSave: (connection: Connection) => void
  onCancel: () => void
  initialData?: Connection | null
}

export function ConnectionForm({ onSave, onCancel, initialData }: ConnectionFormProps) {
  const [name, setName] = useState(initialData?.name || '')
  const [protocol, setProtocol] = useState<ProtocolType>(initialData?.protocol || 'Modbus TCP')
  const [config, setConfig] = useState<any>(initialData?.config || {})

  useEffect(() => {
    if (initialData) {
      setName(initialData.name)
      setProtocol(initialData.protocol)
      setConfig(initialData.config)
    }
  }, [initialData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Empty number fields fall back to the placeholder value; the inputs' min/max already blocked out-of-range numbers.
    const defaults: Record<string, unknown> =
      protocol === 'SNMP' ? { port: 161 } : protocol === 'Modbus TCP' ? { port: 502, timeout: 1000 } : protocol === 'Modbus RTU' ? { timeout: 1000 } : {}
    const filled = { ...config }
    for (const [k, v] of Object.entries(defaults)) if (filled[k] == null || Number.isNaN(filled[k])) filled[k] = v

    const connection: Connection = {
      id: initialData?.id || Date.now().toString(),
      name,
      protocol,
      config: filled,
      status: 'disconnected',
    }

    onSave(connection)
  }

  const renderProtocolFields = () => {
    switch (protocol) {
      case 'Modbus TCP':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="host">Host</Label>
              <Input
                id="host"
                placeholder="192.168.1.100"
                value={config.host || ''}
                onChange={(e) => setConfig({ ...config, host: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                placeholder="502"
                min={1}
                max={65535}
                value={config.port ?? ''}
                onChange={(e) => setConfig({ ...config, port: e.target.value === '' ? undefined : parseInt(e.target.value) })}
              />
              {config.port != null && (config.port < 1 || config.port > 65535) && (
                <p className="text-xs text-danger">Port harus antara 1 dan 65535.</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="timeout">Timeout (ms)</Label>
              <Input
                id="timeout"
                type="number"
                placeholder="1000"
                min={1}
                max={600000}
                value={config.timeout ?? ''}
                onChange={(e) => setConfig({ ...config, timeout: e.target.value === '' ? undefined : parseInt(e.target.value) })}
              />
            </div>
          </>
        )

      case 'Modbus RTU':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="serialPort">Port Serial</Label>
              <Input
                id="serialPort"
                placeholder="/dev/ttyUSB0"
                value={config.serialPort || ''}
                onChange={(e) => setConfig({ ...config, serialPort: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="baudRate">Baud Rate</Label>
              <Select
                value={config.baudRate?.toString() || '9600'}
                onValueChange={(value) => setConfig({ ...config, baudRate: parseInt(value) })}
              >
                <SelectTrigger id="baudRate">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="9600">9600</SelectItem>
                  <SelectItem value="19200">19200</SelectItem>
                  <SelectItem value="38400">38400</SelectItem>
                  <SelectItem value="57600">57600</SelectItem>
                  <SelectItem value="115200">115200</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dataBits">Data Bits</Label>
              <Select
                value={config.dataBits?.toString() || '8'}
                onValueChange={(value) => setConfig({ ...config, dataBits: parseInt(value) as 7 | 8 })}
              >
                <SelectTrigger id="dataBits">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7</SelectItem>
                  <SelectItem value="8">8</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stopBits">Stop Bits</Label>
              <Select
                value={config.stopBits?.toString() || '1'}
                onValueChange={(value) => setConfig({ ...config, stopBits: parseInt(value) as 1 | 2 })}
              >
                <SelectTrigger id="stopBits">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="parity">Parity</Label>
              <Select
                value={config.parity || 'none'}
                onValueChange={(value) => setConfig({ ...config, parity: value })}
              >
                <SelectTrigger id="parity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="even">Even</SelectItem>
                  <SelectItem value="odd">Odd</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="timeout">Timeout (ms)</Label>
              <Input
                id="timeout"
                type="number"
                placeholder="1000"
                min={1}
                max={600000}
                value={config.timeout ?? ''}
                onChange={(e) => setConfig({ ...config, timeout: e.target.value === '' ? undefined : parseInt(e.target.value) })}
              />
            </div>
          </>
        )

      case 'Digital Input':
      case 'Digital Output':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="pins">Pin Numbers (comma-separated)</Label>
              <Input
                id="pins"
                placeholder="0,1,2,3"
                value={config.pins?.join(',') || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    pins: e.target.value.split(',').map((p) => parseInt(p.trim())).filter((p) => !isNaN(p)),
                  })
                }
              />
              <p className="text-xs text-muted-foreground">Contoh: 0,1,2,3 untuk pin 0 sampai 3</p>
            </div>
            <div className="space-y-2">
              <Label>Mode</Label>
              <div className="flex items-center h-10 px-3 py-2 border rounded-md bg-muted">
                <span className="text-sm font-medium">
                  {protocol === 'Digital Input' ? 'Input (Read)' : 'Output (Write)'}
                </span>
              </div>
            </div>
          </>
        )

      case 'SNMP':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="snmpHost">Host</Label>
              <Input
                id="snmpHost"
                placeholder="192.168.1.100"
                value={config.host || ''}
                onChange={(e) => setConfig({ ...config, host: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="snmpPort">Port</Label>
              <Input
                id="snmpPort"
                type="number"
                placeholder="161"
                min={1}
                max={65535}
                value={config.port ?? ''}
                onChange={(e) => setConfig({ ...config, port: e.target.value === '' ? undefined : parseInt(e.target.value) })}
              />
              {config.port != null && (config.port < 1 || config.port > 65535) && (
                <p className="text-xs text-danger">Port harus antara 1 dan 65535.</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="version">Versi SNMP</Label>
              <Select
                value={config.version || 'v2c'}
                onValueChange={(value) => setConfig({ ...config, version: value })}
              >
                <SelectTrigger id="version">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="v1">v1</SelectItem>
                  <SelectItem value="v2c">v2c</SelectItem>
                  <SelectItem value="v3">v3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(config.version === 'v1' || config.version === 'v2c') && (
              <div className="space-y-2">
                <Label htmlFor="community">Community String</Label>
                <Input
                  id="community"
                  placeholder="public"
                  value={config.community || ''}
                  onChange={(e) => setConfig({ ...config, community: e.target.value })}
                />
              </div>
            )}
          </>
        )
    }
  }

  return (
    // Rendered inside a Dialog by ConnectionStep (UI_CONTRACT §3.2: create/edit from a list → Dialog)
    <>
      <DialogHeader>
        <DialogTitle>{initialData ? 'Edit Koneksi' : 'Koneksi Baru'}</DialogTitle>
        <DialogDescription>Konfigurasi transport layer untuk perangkat Anda</DialogDescription>
      </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Koneksi</Label>
              <Input
                id="name"
                placeholder="Koneksi Perangkat Saya"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="protocol">Tipe Protokol</Label>
              <Select
                value={protocol}
                onValueChange={(value) => {
                  setProtocol(value as ProtocolType)
                  // Reset config but preserve some defaults for SNMP
                  if (value === 'SNMP') {
                    setConfig({ version: 'v2c', port: 161 })
                  } else {
                    setConfig({})
                  }
                }}
              >
                <SelectTrigger id="protocol">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Modbus TCP">Modbus TCP</SelectItem>
                  <SelectItem value="Modbus RTU">Modbus RTU</SelectItem>
                  <SelectItem value="Digital Input">Digital Input</SelectItem>
                  <SelectItem value="Digital Output">Digital Output</SelectItem>
                  <SelectItem value="SNMP">SNMP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {renderProtocolFields()}

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Batal
            </Button>
            <Button type="submit">
              {initialData ? 'Simpan Perubahan' : 'Buat Koneksi'}
            </Button>
          </DialogFooter>
        </form>
    </>
  )
}

