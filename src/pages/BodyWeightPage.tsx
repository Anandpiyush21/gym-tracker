import { useMemo, useState } from 'react'
import { Plus, Scale, Trash2 } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Sheet } from '../components/ui/Sheet'
import { StatTile } from '../components/ui/StatTile'
import { EmptyState } from '../components/ui/EmptyState'
import { BodyWeightChart } from '../components/charts/BodyWeightChart'
import { TIME_RANGES, formatFullDate, formatShortDate, rangeStartDate, todayISODate, type TimeRange } from '../utils/dates'
import { roundTo } from '../utils/calculations'

export default function BodyWeightPage() {
  const { data, addBodyWeightEntry, deleteBodyWeightEntry } = useAppData()
  const { bodyWeightEntries, settings } = data
  const unit = settings.weightUnit
  const [range, setRange] = useState<TimeRange>('3M')
  const [logOpen, setLogOpen] = useState(false)
  const [weightInput, setWeightInput] = useState('')
  const [dateInput, setDateInput] = useState(todayISODate())
  const [noteInput, setNoteInput] = useState('')

  const sorted = useMemo(() => [...bodyWeightEntries].sort((a, b) => a.date.localeCompare(b.date)), [bodyWeightEntries])
  const rangedEntries = useMemo(() => {
    const start = rangeStartDate(range)
    if (!start) return sorted
    return sorted.filter((e) => e.date >= start)
  }, [sorted, range])

  const current = sorted[sorted.length - 1] ?? null
  const starting = sorted[0] ?? null
  const lowest = sorted.length ? sorted.reduce((a, b) => (b.weight < a.weight ? b : a)) : null
  const highest = sorted.length ? sorted.reduce((a, b) => (b.weight > a.weight ? b : a)) : null
  const changeSinceStart = current && starting ? roundTo(current.weight - starting.weight, 1) : null

  function handleLog() {
    const weight = parseFloat(weightInput)
    if (Number.isNaN(weight) || weight <= 0) return
    addBodyWeightEntry({ date: dateInput, weight, note: noteInput.trim() || undefined })
    setLogOpen(false)
    setWeightInput('')
    setNoteInput('')
    setDateInput(todayISODate())
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out] pb-8">
      <PageHeader
        title="Body Weight"
        back
        action={
          <Button size="sm" onClick={() => setLogOpen(true)}>
            <Plus size={16} /> Log
          </Button>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Scale size={40} strokeWidth={1.5} />}
          title="No body-weight measurements yet."
          description="Log your weight to start tracking your progress."
          action={<Button onClick={() => setLogOpen(true)}><Plus size={16} /> Log your first weight</Button>}
        />
      ) : (
        <>
          <Card className="p-5 mb-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-(--color-text-faint)">Current Weight</p>
            <p className="text-4xl font-extrabold mt-1">
              {current!.weight}
              <span className="text-lg font-semibold text-(--color-text-faint)">{unit}</span>
            </p>
            <p className="text-xs text-(--color-text-dim) mt-1">Logged {formatShortDate(current!.date)}</p>
          </Card>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <StatTile label="Starting" value={`${starting!.weight}${unit}`} />
            <StatTile
              label="Change"
              value={`${changeSinceStart! > 0 ? '+' : ''}${changeSinceStart}${unit}`}
            />
            <StatTile label="Lowest" value={`${lowest!.weight}${unit}`} />
            <StatTile label="Highest" value={`${highest!.weight}${unit}`} />
          </div>

          <div className="flex gap-1.5 overflow-x-auto mb-3">
            {TIME_RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => setRange(r.value)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border ${
                  range === r.value
                    ? 'bg-(--color-accent) border-(--color-accent) text-white'
                    : 'border-(--color-border) text-(--color-text-dim)'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <Card className="p-4 mb-5">
            {rangedEntries.length < 2 ? (
              <div className="h-40 flex items-center justify-center text-sm text-(--color-text-faint) text-center px-6">
                Log at least two measurements in this range to see a trend line.
              </div>
            ) : (
              <BodyWeightChart entries={rangedEntries} unit={unit} />
            )}
          </Card>

          <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">History</h2>
          <div className="space-y-2">
            {[...sorted].reverse().map((entry) => (
              <Card key={entry.id} className="p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">
                    {entry.weight}
                    {unit}
                  </p>
                  <p className="text-xs text-(--color-text-faint)">{formatFullDate(entry.date)}</p>
                  {entry.note && <p className="text-xs text-(--color-text-dim) mt-0.5">{entry.note}</p>}
                </div>
                <button
                  onClick={() => deleteBodyWeightEntry(entry.id)}
                  aria-label="Delete entry"
                  className="h-9 w-9 flex items-center justify-center text-(--color-text-faint) hover:text-(--color-danger)"
                >
                  <Trash2 size={16} />
                </button>
              </Card>
            ))}
          </div>
        </>
      )}

      <Sheet open={logOpen} onClose={() => setLogOpen(false)} title="Log Weight">
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
              Weight ({unit}) *
            </label>
            <input
              autoFocus
              type="number"
              inputMode="decimal"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="83.2"
              className="w-full rounded-xl bg-(--color-surface-3) px-4 py-3 text-lg font-bold outline-none border border-transparent focus:border-(--color-accent)"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={dateInput}
              max={todayISODate()}
              onChange={(e) => setDateInput(e.target.value)}
              className="w-full rounded-xl bg-(--color-surface-3) px-4 py-3 text-sm outline-none border border-transparent focus:border-(--color-accent)"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
              Note (optional)
            </label>
            <input
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="e.g. After fasted cardio"
              className="w-full rounded-xl bg-(--color-surface-3) px-4 py-3 text-sm outline-none border border-transparent focus:border-(--color-accent)"
            />
          </div>
          <Button size="lg" disabled={!weightInput} onClick={handleLog}>
            Save Weight
          </Button>
        </div>
      </Sheet>
    </div>
  )
}
