import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MoreVertical, Plus } from 'lucide-react'
import type { WorkoutExercise, WorkoutSet } from '../../types'
import { Card } from '../ui/Card'
import { SetRow } from './SetRow'
import { exerciseVolume } from '../../utils/calculations'

export function ExerciseWorkoutCard({
  workoutExercise,
  previousSets,
  unit,
  onUpdateSet,
  onAddSet,
  onDeleteSet,
  onToggleSetComplete,
  onRemoveExercise,
}: {
  workoutExercise: WorkoutExercise
  previousSets: WorkoutSet[] | null
  unit: 'kg' | 'lb'
  onUpdateSet: (setId: string, patch: Partial<WorkoutSet>) => void
  onAddSet: () => void
  onDeleteSet: (setId: string) => void
  onToggleSetComplete: (setId: string) => void
  onRemoveExercise: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const completedCount = workoutExercise.sets.filter((s) => s.completed).length
  const volume = exerciseVolume(workoutExercise.sets)

  return (
    <Card className="p-4 mb-3 animate-[slide-up_0.25s_cubic-bezier(0.16,1,0.3,1)]">
      <div className="flex items-start justify-between mb-1">
        <Link to={`/exercises/${workoutExercise.exerciseId}`} className="min-w-0">
          <h3 className="font-bold text-base truncate hover:text-(--color-accent) transition-colors">
            {workoutExercise.exerciseName}
          </h3>
        </Link>
        <div className="relative shrink-0">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Exercise options"
            className="h-8 w-8 flex items-center justify-center rounded-full text-(--color-text-faint) hover:bg-(--color-surface-3)"
          >
            <MoreVertical size={17} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-(--color-border) bg-(--color-surface-2) shadow-xl py-1">
              <button
                onClick={() => {
                  setMenuOpen(false)
                  onRemoveExercise()
                }}
                className="w-full text-left px-3.5 py-2.5 text-sm text-(--color-danger) hover:bg-(--color-surface-3)"
              >
                Remove exercise
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-(--color-text-faint) mb-2">
        {completedCount}/{workoutExercise.sets.length} sets · {Math.round(volume).toLocaleString()} {unit} volume
      </p>

      {previousSets && previousSets.length > 0 && (
        <div className="mb-2 rounded-lg bg-(--color-surface-3)/60 px-3 py-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint) mb-1">Last Time</p>
          <p className="text-xs text-(--color-text-dim) font-mono">
            {previousSets.map((s) => `${s.weight}${unit}×${s.reps}`).join('   ')}
          </p>
        </div>
      )}

      <div className="grid grid-cols-[28px_1fr_1fr_40px_36px] gap-2 px-0.5 mb-0.5">
        <span />
        <span className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint) text-center">
          Weight ({unit})
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint) text-center">Reps</span>
        <span />
        <span />
      </div>

      {workoutExercise.sets.map((set) => (
        <SetRow
          key={set.id}
          set={set}
          unit={unit}
          onUpdate={(patch) => onUpdateSet(set.id, patch)}
          onDelete={() => onDeleteSet(set.id)}
          onToggleComplete={() => onToggleSetComplete(set.id)}
        />
      ))}

      <button
        onClick={onAddSet}
        className="w-full flex items-center justify-center gap-1.5 mt-2 py-2.5 rounded-xl border border-dashed border-(--color-border-strong) text-sm font-semibold text-(--color-text-dim) hover:text-(--color-accent) hover:border-(--color-accent) transition-colors"
      >
        <Plus size={16} /> Add Set
      </button>
    </Card>
  )
}
