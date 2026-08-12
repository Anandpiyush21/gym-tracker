import { Check, Trash2 } from 'lucide-react'
import type { WorkoutSet } from '../../types'
import { WEIGHT_STEP_KG } from '../../utils/calculations'

function CompactField({
  value,
  onChange,
  step,
  decimals,
}: {
  value: number
  onChange: (v: number) => void
  step: number
  decimals: number
}) {
  return (
    <input
      type="number"
      inputMode="decimal"
      value={value}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const v = parseFloat(e.target.value)
        onChange(Number.isNaN(v) ? 0 : v)
      }}
      step={step}
      className="w-full min-w-0 text-center text-base font-bold tabular-nums bg-(--color-surface-3) rounded-lg py-2.5 border border-transparent focus:border-(--color-accent) outline-none"
      aria-label="value"
      data-decimals={decimals}
    />
  )
}

export function SetRow({
  set,
  unit,
  onUpdate,
  onDelete,
  onToggleComplete,
}: {
  set: WorkoutSet
  unit: 'kg' | 'lb'
  onUpdate: (patch: Partial<WorkoutSet>) => void
  onDelete: () => void
  onToggleComplete: () => void
}) {
  const weightStep = unit === 'kg' ? WEIGHT_STEP_KG : 5

  return (
    <div
      className={`grid grid-cols-[28px_1fr_1fr_40px_36px] items-center gap-2 py-1.5 transition-colors ${
        set.completed ? 'opacity-100' : ''
      }`}
    >
      <span className="text-xs font-bold text-(--color-text-faint) text-center">{set.setNumber}</span>
      <CompactField value={set.weight} onChange={(v) => onUpdate({ weight: v })} step={weightStep} decimals={1} />
      <CompactField value={set.reps} onChange={(v) => onUpdate({ reps: v })} step={1} decimals={0} />
      <button
        onClick={onToggleComplete}
        aria-label={set.completed ? 'Mark set incomplete' : 'Mark set complete'}
        aria-pressed={set.completed}
        className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors ${
          set.completed
            ? 'bg-(--color-success) text-white'
            : 'bg-(--color-surface-3) text-(--color-text-faint) border border-(--color-border-strong)'
        }`}
      >
        <Check size={18} strokeWidth={3} />
      </button>
      <button
        onClick={onDelete}
        aria-label="Delete set"
        className="h-9 w-9 flex items-center justify-center text-(--color-text-faint) hover:text-(--color-danger)"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}
