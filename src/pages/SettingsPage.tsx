import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  ChevronRight,
  Download,
  Layers,
  Moon,
  Scale,
  Sun,
  Upload,
  Zap,
} from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { exportAppDataFile, parseImportFile } from '../services/storage'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { kgToLb, lbToKg, roundTo } from '../utils/calculations'

const REST_PRESETS = [30, 60, 90, 120, 180]

export default function SettingsPage() {
  const { data, updateSettings, replaceAllData, resetAllData } = useAppData()
  const { canInstall, promptInstall, installed } = useInstallPrompt()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importMessage, setImportMessage] = useState<string | null>(null)

  const { settings } = data

  function setUnit(unit: 'kg' | 'lb') {
    if (unit === settings.weightUnit) return
    replaceAllData({
      ...data,
      settings: { ...settings, weightUnit: unit },
      bodyWeightEntries: data.bodyWeightEntries.map((e) => ({
        ...e,
        weight: roundTo(unit === 'lb' ? kgToLb(e.weight) : lbToKg(e.weight), 1),
      })),
      workouts: data.workouts.map((w) => ({
        ...w,
        exercises: w.exercises.map((ex) => ({
          ...ex,
          sets: ex.sets.map((s) => ({
            ...s,
            weight: roundTo(unit === 'lb' ? kgToLb(s.weight) : lbToKg(s.weight), 1),
          })),
        })),
      })),
    })
  }

  function handleExport() {
    exportAppDataFile(data)
  }

  async function handleImportFile(file: File) {
    try {
      const imported = await parseImportFile(file)
      if (confirm('Importing will replace all current data on this device. Continue?')) {
        replaceAllData(imported)
        setImportMessage('Backup imported successfully.')
      }
    } catch (err) {
      setImportMessage(err instanceof Error ? err.message : 'Failed to import backup.')
    }
  }

  function handleClearData() {
    if (confirm('This will permanently delete all workouts, body-weight logs, templates, and custom exercises on this device. This cannot be undone. Continue?')) {
      resetAllData()
    }
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out] pb-8">
      <PageHeader title="Profile" subtitle="Settings and data" />

      <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">Navigate</h2>
      <Card className="mb-6 divide-y divide-(--color-border) p-0 overflow-hidden">
        <SettingsLink to="/bodyweight" icon={<Scale size={18} />} label="Body Weight" />
        <SettingsLink to="/history" icon={<CalendarDays size={18} />} label="History" />
        <SettingsLink to="/templates" icon={<Layers size={18} />} label="Templates" />
      </Card>

      <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">Preferences</h2>
      <Card className="p-4 mb-3">
        <p className="text-sm font-semibold mb-2">Weight Unit</p>
        <div className="flex rounded-xl bg-(--color-surface-3) p-1">
          {(['kg', 'lb'] as const).map((u) => (
            <button
              key={u}
              onClick={() => setUnit(u)}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
                settings.weightUnit === u ? 'bg-(--color-accent) text-white' : 'text-(--color-text-dim)'
              }`}
            >
              {u.toUpperCase()}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-4 mb-3">
        <p className="text-sm font-semibold mb-2">Default Rest Timer</p>
        <div className="flex gap-2 flex-wrap">
          {REST_PRESETS.map((s) => (
            <button
              key={s}
              onClick={() => updateSettings((st) => ({ ...st, defaultRestTimer: s }))}
              className={`px-3.5 py-2 rounded-full text-xs font-bold border ${
                settings.defaultRestTimer === s
                  ? 'bg-(--color-accent) border-(--color-accent) text-white'
                  : 'border-(--color-border) text-(--color-text-dim)'
              }`}
            >
              {s}s
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-4 mb-6">
        <p className="text-sm font-semibold mb-2">Theme</p>
        <div className="flex rounded-xl bg-(--color-surface-3) p-1">
          <button
            onClick={() => updateSettings((s) => ({ ...s, theme: 'dark' }))}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold transition-colors ${
              settings.theme === 'dark' ? 'bg-(--color-accent) text-white' : 'text-(--color-text-dim)'
            }`}
          >
            <Moon size={15} /> Dark
          </button>
          <button
            onClick={() => updateSettings((s) => ({ ...s, theme: 'light' }))}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold transition-colors ${
              settings.theme === 'light' ? 'bg-(--color-accent) text-white' : 'text-(--color-text-dim)'
            }`}
          >
            <Sun size={15} /> Light
          </button>
        </div>
      </Card>

      {!installed && (
        <Card className="p-4 mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Install Forge</p>
            <p className="text-xs text-(--color-text-faint) mt-0.5">Add to your home screen for the full app experience.</p>
          </div>
          <Button size="sm" disabled={!canInstall} onClick={promptInstall}>
            <Zap size={14} /> Install
          </Button>
        </Card>
      )}

      <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">Data</h2>
      <Card className="p-4 mb-3">
        <p className="text-sm font-semibold mb-1">Backup &amp; Restore</p>
        <p className="text-xs text-(--color-text-faint) mb-3">
          Your data lives only on this device. Export a backup regularly, especially before clearing your browser data.
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={handleExport}>
            <Download size={16} /> Export
          </Button>
          <Button variant="secondary" className="flex-1" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Import
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleImportFile(file)
              e.target.value = ''
            }}
          />
        </div>
        {importMessage && <p className="text-xs text-(--color-text-dim) mt-2">{importMessage}</p>}
      </Card>

      <Card className="p-4 mb-6 border-(--color-danger)/30">
        <p className="text-sm font-semibold text-(--color-danger) flex items-center gap-1.5 mb-1">
          <AlertTriangle size={15} /> Clear All Data
        </p>
        <p className="text-xs text-(--color-text-faint) mb-3">
          Permanently deletes every workout, body-weight entry, template, and custom exercise on this device.
        </p>
        <Button variant="danger" className="w-full" onClick={handleClearData}>
          Clear All Data
        </Button>
      </Card>

      <div className="text-center text-xs text-(--color-text-faint) space-y-1 pb-4">
        <p className="font-semibold text-(--color-text-dim)">Forge — Strength Tracker</p>
        <p>Version 1.0.0</p>
        <p>Your workout data stays on this device and is never uploaded to a server.</p>
      </div>
    </div>
  )
}

function SettingsLink({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-4 py-3.5 hover:bg-(--color-surface-2) transition-colors">
      <span className="text-(--color-text-dim)">{icon}</span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <ChevronRight size={17} className="text-(--color-text-faint)" />
    </Link>
  )
}
