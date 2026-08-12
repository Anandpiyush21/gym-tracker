import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Star, Trash2, Pencil, Dumbbell } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { StatTile } from '../components/ui/StatTile'
import { EmptyState } from '../components/ui/EmptyState'
import { ExerciseProgressChart } from '../components/charts/ExerciseProgressChart'
import { findExercise } from '../services/exerciseCatalog'
import { computeExercisePRs, filterWorkoutsByRange, getExerciseHistory } from '../services/analytics'
import { estimate1RM, exerciseVolume, roundTo } from '../utils/calculations'
import { formatShortDate, TIME_RANGES, type TimeRange } from '../utils/dates'
import { AddCustomExerciseSheet } from '../components/exercise/AddCustomExerciseSheet'
import type { CustomExercise } from '../types'

export default function ExerciseDetailPage() {
  const { exerciseId = '' } = useParams()
  const navigate = useNavigate()
  const { data, toggleFavorite, deleteCustomExercise } = useAppData()
  const [range, setRange] = useState<TimeRange>('3M')
  const [editOpen, setEditOpen] = useState(false)

  const exercise = findExercise(exerciseId, data.customExercises)
  const isFavorite = data.favoriteExerciseIds.includes(exerciseId)

  const fullHistory = useMemo(() => getExerciseHistory(exerciseId, data.workouts), [exerciseId, data.workouts])
  const prs = useMemo(() => computeExercisePRs(exerciseId, data.workouts), [exerciseId, data.workouts])
  const rangedWorkouts = useMemo(() => filterWorkoutsByRange(data.workouts, range), [data.workouts, range])
  const rangedHistory = useMemo(
    () => getExerciseHistory(exerciseId, rangedWorkouts).slice().reverse(),
    [exerciseId, rangedWorkouts],
  )

  const weightSeries = useMemo(
    () =>
      rangedHistory.map((h) => ({
        date: h.workout.date,
        value: Math.max(...h.workoutExercise.sets.filter((s) => s.completed).map((s) => s.weight), 0),
      })),
    [rangedHistory],
  )

  const e1rmSeries = useMemo(
    () =>
      rangedHistory.map((h) => ({
        date: h.workout.date,
        value: roundTo(
          Math.max(...h.workoutExercise.sets.filter((s) => s.completed).map((s) => estimate1RM(s.weight, s.reps)), 0),
          1,
        ),
      })),
    [rangedHistory],
  )

  const volumeSeries = useMemo(
    () =>
      rangedHistory.map((h) => ({
        date: h.workout.date,
        value: Math.round(exerciseVolume(h.workoutExercise.sets)),
      })),
    [rangedHistory],
  )

  if (!exercise) {
    return (
      <div>
        <PageHeader title="Exercise" back />
        <EmptyState title="Exercise not found" description="This exercise may have been removed." />
      </div>
    )
  }

  const unit = data.settings.weightUnit
  const isCustom = 'isCustom' in exercise

  function handleDelete() {
    if (!isCustom) return
    if (confirm(`Delete "${exercise!.name}"? Your workout history will be kept.`)) {
      deleteCustomExercise(exercise!.id)
      navigate('/exercises')
    }
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out] pb-8">
      <PageHeader
        title={exercise.name}
        subtitle={`${exercise.primaryMuscle} · ${exercise.equipment.join(', ')}`}
        back
        action={
          <div className="flex items-center gap-1">
            {isCustom && (
              <>
                <button
                  onClick={() => setEditOpen(true)}
                  aria-label="Edit exercise"
                  className="h-10 w-10 flex items-center justify-center rounded-full text-(--color-text-dim) hover:bg-(--color-surface-2)"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={handleDelete}
                  aria-label="Delete exercise"
                  className="h-10 w-10 flex items-center justify-center rounded-full text-(--color-danger) hover:bg-(--color-surface-2)"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
            <button
              onClick={() => toggleFavorite(exercise!.id)}
              aria-label={isFavorite ? 'Unfavorite' : 'Favorite'}
              className="h-10 w-10 flex items-center justify-center rounded-full text-(--color-text-dim) hover:bg-(--color-surface-2)"
            >
              <Star size={19} fill={isFavorite ? 'currentColor' : 'none'} className={isFavorite ? 'text-(--color-accent)' : ''} />
            </button>
          </div>
        }
      />

      {fullHistory.length === 0 ? (
        <EmptyState
          icon={<Dumbbell size={40} strokeWidth={1.5} />}
          title="No history yet."
          description="Complete this exercise to start building your progression."
        />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5 mb-5">
            <StatTile label="Best Weight" value={prs.maxWeight ? `${prs.maxWeight.value}${unit}` : '—'} />
            <StatTile label="Best Reps" value={prs.maxReps?.value ?? '—'} />
            <StatTile
              label="Est. 1RM"
              value={prs.maxEstimated1RM ? `${roundTo(prs.maxEstimated1RM.value, 0)}${unit}` : '—'}
            />
            <StatTile label="Total Volume" value={`${Math.round(prs.totalVolume).toLocaleString()}${unit}`} />
            <StatTile label="Sessions" value={prs.sessionCount} />
            <StatTile label="Last Performed" value={prs.lastPerformed ? formatShortDate(prs.lastPerformed) : '—'} />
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

          <Card className="p-4 mb-3">
            <p className="text-xs font-bold uppercase tracking-wide text-(--color-text-faint) mb-1">Max Weight</p>
            <ExerciseProgressChart data={weightSeries} unit={unit} label="Weight" />
          </Card>

          <Card className="p-4 mb-3">
            <p className="text-xs font-bold uppercase tracking-wide text-(--color-text-faint) mb-1">
              Estimated 1RM <span className="normal-case font-normal text-(--color-text-faint)">(Epley formula, estimate only)</span>
            </p>
            <ExerciseProgressChart data={e1rmSeries} unit={unit} label="Est. 1RM" />
          </Card>

          <Card className="p-4 mb-5">
            <p className="text-xs font-bold uppercase tracking-wide text-(--color-text-faint) mb-1">Session Volume</p>
            <ExerciseProgressChart data={volumeSeries} unit={unit} label="Volume" />
          </Card>

          <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">History</h2>
          <div className="space-y-2.5">
            {fullHistory.map(({ workout, workoutExercise }) => (
              <Card key={workout.id} className="p-3.5">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold">{formatShortDate(workout.date)}</span>
                  <span className="text-xs text-(--color-text-faint)">
                    {Math.round(exerciseVolume(workoutExercise.sets)).toLocaleString()} {unit}
                  </span>
                </div>
                <p className="text-xs text-(--color-text-dim) font-mono">
                  {workoutExercise.sets
                    .filter((s) => s.completed)
                    .map((s) => `${s.weight}${unit}×${s.reps}`)
                    .join('   ')}
                </p>
              </Card>
            ))}
          </div>
        </>
      )}

      {isCustom && (
        <AddCustomExerciseSheet
          open={editOpen}
          onClose={() => setEditOpen(false)}
          editingExercise={exercise as CustomExercise}
          onCreated={() => setEditOpen(false)}
        />
      )}
    </div>
  )
}
