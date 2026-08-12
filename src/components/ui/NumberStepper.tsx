import { Minus, Plus } from 'lucide-react'

export function NumberStepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  suffix,
  decimals = 0,
}: {
  value: number
  onChange: (next: number) => void
  step?: number
  min?: number
  max?: number
  suffix?: string
  decimals?: number
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  const round = (v: number) => {
    const factor = 10 ** decimals
    return Math.round(v * factor) / factor
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(clamp(round(value - step)))}
        aria-label="Decrease"
        className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl bg-(--color-surface-3) text-(--color-text) active:scale-95 disabled:opacity-30"
        disabled={value <= min}
      >
        <Minus size={18} />
      </button>
      <div className="relative flex-1 min-w-0">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => {
            const v = parseFloat(e.target.value)
            onChange(Number.isNaN(v) ? min : clamp(v))
          }}
          className="w-full text-center text-xl font-bold tabular-nums bg-(--color-surface-3) rounded-xl py-2.5 border border-transparent focus:border-(--color-accent) outline-none"
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-(--color-text-faint)">
            {suffix}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(clamp(round(value + step)))}
        aria-label="Increase"
        className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl bg-(--color-surface-3) text-(--color-text) active:scale-95 disabled:opacity-30"
        disabled={value >= max}
      >
        <Plus size={18} />
      </button>
    </div>
  )
}
