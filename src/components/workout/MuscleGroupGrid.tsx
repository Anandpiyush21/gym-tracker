import { Check } from 'lucide-react'
import { MUSCLE_GROUPS, type MuscleGroup } from '../../types'

const MUSCLE_ICONS: Partial<Record<MuscleGroup, string>> = {
  Chest: '🫀',
  Back: '🦾',
  Shoulders: '💪',
  Biceps: '💪',
  Triceps: '💪',
  Forearms: '✊',
  Legs: '🦵',
  Glutes: '🍑',
  Calves: '🦵',
  Abs: '🔲',
  Adductors: '🦵',
  Abductors: '🦵',
  'Full Body': '⚡',
}

export function MuscleGroupGrid({
  selected,
  onToggle,
}: {
  selected: MuscleGroup[]
  onToggle: (m: MuscleGroup) => void
}) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {MUSCLE_GROUPS.map((m) => {
        const active = selected.includes(m)
        return (
          <button
            key={m}
            type="button"
            onClick={() => onToggle(m)}
            aria-pressed={active}
            className={`relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border py-4 px-2 text-sm font-semibold transition-all min-h-[84px] ${
              active
                ? 'border-(--color-accent) bg-(--color-accent-dim) text-(--color-text)'
                : 'border-(--color-border) bg-(--color-surface) text-(--color-text-dim) hover:border-(--color-border-strong)'
            }`}
          >
            {active && (
              <span className="absolute top-2 right-2 h-4 w-4 rounded-full bg-(--color-accent) flex items-center justify-center">
                <Check size={11} strokeWidth={3} className="text-white" />
              </span>
            )}
            <span className="text-xl leading-none">{MUSCLE_ICONS[m] ?? '🏋️'}</span>
            <span className="text-center leading-tight">{m}</span>
          </button>
        )
      })}
    </div>
  )
}
