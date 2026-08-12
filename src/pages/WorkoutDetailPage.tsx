import { useNavigate, useParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SetRow } from '../components/workout/SetRow'
import { exerciseVolume, workoutSetCount, workoutVolume } from '../utils/calculations'
import { formatDurationHuman, formatFullDate } from '../utils/dates'
import type { WorkoutSet } from '../types'

export default function WorkoutDetailPage() {
  const { workoutId = '' } = useParams()
  const navigate = useNavigate()
  const { data, updateWorkout, deleteWorkout } = useAppData()
  const workout = data.workouts.find((w) => w.id === workoutId)

  if (!workout) {
    return (
      <div>
        <PageHeader title="Workout" back />
        <EmptyState title="Workout not found" description="This workout may have been deleted." />
      </div>
    )
  }

  const unit = data.settings.weightUnit

  function updateSet(exerciseId: string, setId: string, patch: Partial<WorkoutSet>) {
    updateWorkout(workoutId, (w) => ({
      ...w,
      exercises: w.exercises.map((ex) =>
        ex.id === exerciseId ? { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) } : ex,
      ),
    }))
  }

  function deleteSet(exerciseId: string, setId: string) {
    updateWorkout(workoutId, (w) => ({
      ...w,
      exercises: w.exercises.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId).map((s, i) => ({ ...s, setNumber: i + 1 })) }
          : ex,
      ),
    }))
  }

  function handleDeleteWorkout() {
    if (confirm('Delete this workout? This cannot be undone.')) {
      deleteWorkout(workoutId)
      navigate('/history', { replace: true })
    }
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out] pb-8">
      <PageHeader
        title={workout.templateName || workout.muscleGroups.join(' + ') || 'Workout'}
        subtitle={formatFullDate(workout.date)}
        back
        action={
          <button
            onClick={handleDeleteWorkout}
            aria-label="Delete workout"
            className="h-10 w-10 flex items-center justify-center rounded-full text-(--color-danger) hover:bg-(--color-surface-2)"
          >
            <Trash2 size={18} />
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-2.5 mb-5">
        <Card className="p-3 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint)">Duration</p>
          <p className="text-lg font-bold mt-0.5">{workout.duration != null ? formatDurationHuman(workout.duration) : '—'}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint)">Sets</p>
          <p className="text-lg font-bold mt-0.5">{workoutSetCount(workout)}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint)">Volume</p>
          <p className="text-lg font-bold mt-0.5">
            {Math.round(workoutVolume(workout)).toLocaleString()}
            {unit}
          </p>
        </Card>
      </div>

      {workout.notes && (
        <Card className="p-3.5 mb-4">
          <p className="text-xs font-bold uppercase tracking-wide text-(--color-text-faint) mb-1">Notes</p>
          <p className="text-sm text-(--color-text-dim)">{workout.notes}</p>
        </Card>
      )}

      {workout.exercises.map((ex) => (
        <Card key={ex.id} className="p-4 mb-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-sm">{ex.exerciseName}</h3>
            <span className="text-xs text-(--color-text-faint)">
              {Math.round(exerciseVolume(ex.sets)).toLocaleString()} {unit}
            </span>
          </div>
          <div className="grid grid-cols-[28px_1fr_1fr_40px_36px] gap-2 px-0.5 mb-0.5">
            <span />
            <span className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint) text-center">
              Weight ({unit})
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wide text-(--color-text-faint) text-center">Reps</span>
            <span />
            <span />
          </div>
          {ex.sets.map((set) => (
            <SetRow
              key={set.id}
              set={set}
              unit={unit}
              onUpdate={(patch) => updateSet(ex.id, set.id, patch)}
              onDelete={() => deleteSet(ex.id, set.id)}
              onToggleComplete={() => updateSet(ex.id, set.id, { completed: !set.completed })}
            />
          ))}
        </Card>
      ))}
    </div>
  )
}
