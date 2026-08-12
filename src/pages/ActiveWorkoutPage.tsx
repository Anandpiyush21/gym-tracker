import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pause, Play, Plus, Square } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { useElapsedSeconds } from '../hooks/useElapsedSeconds'
import { Button } from '../components/ui/Button'
import { Sheet } from '../components/ui/Sheet'
import { ExercisePickerList } from '../components/exercise/ExercisePickerList'
import { ExerciseWorkoutCard } from '../components/workout/ExerciseWorkoutCard'
import { RestTimerBar } from '../components/workout/RestTimerBar'
import { PRToast } from '../components/workout/PRToast'
import type { Exercise, Workout, WorkoutSet } from '../types'
import { buildWorkoutExercise } from '../services/workoutBuilder'
import { detectNewPRs, getPreviousPerformance } from '../services/analytics'
import { formatDuration } from '../utils/dates'

export default function ActiveWorkoutPage() {
  const { data, setActiveWorkoutDraft, addWorkout } = useAppData()
  const navigate = useNavigate()
  const draft = data.activeWorkoutDraft
  const [addExerciseOpen, setAddExerciseOpen] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const [restSeconds, setRestSeconds] = useState<number | null>(null)
  const [prInfo, setPrInfo] = useState<{ name: string; weight: number; reps: number } | null>(null)

  const elapsed = useElapsedSeconds(draft?.startTime ?? new Date().toISOString(), draft?.pausedAt)
  const finishingRef = useRef(false)

  useEffect(() => {
    if (!draft && !finishingRef.current) navigate('/workout', { replace: true })
  }, [draft, navigate])

  if (!draft) return null

  function updateDraft(updater: (d: NonNullable<typeof draft>) => NonNullable<typeof draft>) {
    setActiveWorkoutDraft(updater(draft!))
  }

  function togglePause() {
    if (draft!.pausedAt) {
      const pausedMs = Date.now() - new Date(draft!.pausedAt).getTime()
      const newStart = new Date(new Date(draft!.startTime).getTime() + pausedMs).toISOString()
      updateDraft((d) => ({ ...d, startTime: newStart, pausedAt: undefined }))
    } else {
      updateDraft((d) => ({ ...d, pausedAt: new Date().toISOString() }))
    }
  }

  function updateSet(exerciseId: string, setId: string, patch: Partial<WorkoutSet>) {
    updateDraft((d) => ({
      ...d,
      exercises: d.exercises.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) }
          : ex,
      ),
    }))
  }

  function addSet(exerciseId: string) {
    updateDraft((d) => ({
      ...d,
      exercises: d.exercises.map((ex) => {
        if (ex.id !== exerciseId) return ex
        const last = ex.sets[ex.sets.length - 1]
        const newSet: WorkoutSet = {
          id: crypto.randomUUID?.() ?? `${Date.now()}`,
          setNumber: ex.sets.length + 1,
          weight: last?.weight ?? 0,
          reps: last?.reps ?? 0,
          completed: false,
        }
        return { ...ex, sets: [...ex.sets, newSet] }
      }),
    }))
  }

  function deleteSet(exerciseId: string, setId: string) {
    updateDraft((d) => ({
      ...d,
      exercises: d.exercises.map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets: ex.sets
                .filter((s) => s.id !== setId)
                .map((s, i) => ({ ...s, setNumber: i + 1 })),
            }
          : ex,
      ),
    }))
  }

  function toggleSetComplete(exerciseId: string, setId: string) {
    const exercise = draft!.exercises.find((e) => e.id === exerciseId)
    const set = exercise?.sets.find((s) => s.id === setId)
    if (!exercise || !set) return

    const willComplete = !set.completed
    updateSet(exerciseId, setId, {
      completed: willComplete,
      timestamp: willComplete ? new Date().toISOString() : undefined,
    })

    if (willComplete) {
      const pr = detectNewPRs(exercise.exerciseId, draft!.id, { ...set, completed: true }, data.workouts)
      if (pr && set.weight > 0) {
        setPrInfo({ name: exercise.exerciseName, weight: set.weight, reps: set.reps })
      }
      setRestSeconds(data.settings.defaultRestTimer)
    }
  }

  function removeExercise(exerciseId: string) {
    updateDraft((d) => ({ ...d, exercises: d.exercises.filter((e) => e.id !== exerciseId) }))
  }

  function addExercise(ex: Exercise) {
    const workoutExercise = buildWorkoutExercise(ex.id, ex.name, data.workouts)
    updateDraft((d) => ({ ...d, exercises: [...d.exercises, workoutExercise] }))
    setAddExerciseOpen(false)
  }

  function finishWorkout() {
    finishingRef.current = true
    const finalWorkout: Workout = {
      id: draft!.id,
      date: draft!.date,
      startTime: draft!.startTime,
      endTime: new Date().toISOString(),
      duration: elapsed,
      muscleGroups: draft!.muscleGroups,
      exercises: draft!.exercises.filter((ex) => ex.sets.some((s) => s.completed)),
      notes: draft!.notes,
      templateId: draft!.templateId,
      templateName: draft!.templateName,
    }
    addWorkout(finalWorkout)
    setActiveWorkoutDraft(undefined)
    navigate(`/history/${finalWorkout.id}`, { replace: true })
  }

  const totalCompletedSets = draft.exercises.reduce((s, e) => s + e.sets.filter((x) => x.completed).length, 0)
  const canFinish = totalCompletedSets > 0

  return (
    <div className="pb-32 animate-[fade-in_0.2s_ease-out]">
      <div className="sticky top-0 z-30 -mx-4 px-4 pt-[env(safe-area-inset-top)] pb-3 bg-(--color-bg)/95 backdrop-blur border-b border-(--color-border)">
        <div className="flex items-center justify-between pt-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-(--color-text-faint)">
              {draft.templateName || draft.muscleGroups.join(' + ')}
            </p>
            <p className="text-2xl font-bold tabular-nums">{formatDuration(elapsed)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={togglePause}
              aria-label={draft.pausedAt ? 'Resume workout' : 'Pause workout'}
              className="h-11 w-11 flex items-center justify-center rounded-full bg-(--color-surface-2) text-(--color-text-dim)"
            >
              {draft.pausedAt ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <Button size="md" onClick={finishWorkout} disabled={!canFinish}>
              <Square size={14} fill="currentColor" /> Finish
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-4">
        {draft.exercises.map((ex) => (
          <ExerciseWorkoutCard
            key={ex.id}
            workoutExercise={ex}
            previousSets={getPreviousPerformance(ex.exerciseId, data.workouts)}
            unit={data.settings.weightUnit}
            onUpdateSet={(setId, patch) => updateSet(ex.id, setId, patch)}
            onAddSet={() => addSet(ex.id)}
            onDeleteSet={(setId) => deleteSet(ex.id, setId)}
            onToggleSetComplete={(setId) => toggleSetComplete(ex.id, setId)}
            onRemoveExercise={() => removeExercise(ex.id)}
          />
        ))}

        <button
          onClick={() => setAddExerciseOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-dashed border-(--color-border-strong) text-sm font-semibold text-(--color-text-dim) hover:text-(--color-accent) hover:border-(--color-accent) transition-colors mb-3"
        >
          <Plus size={18} /> Add Exercise
        </button>

        {notesOpen ? (
          <textarea
            autoFocus
            value={draft.notes ?? ''}
            onChange={(e) => updateDraft((d) => ({ ...d, notes: e.target.value }))}
            placeholder="How did this workout feel?"
            rows={3}
            className="w-full rounded-xl bg-(--color-surface) border border-(--color-border) px-4 py-3 text-sm outline-none focus:border-(--color-accent)"
          />
        ) : (
          <button
            onClick={() => setNotesOpen(true)}
            className="text-sm font-medium text-(--color-text-faint) hover:text-(--color-text-dim)"
          >
            + Add workout note
          </button>
        )}
      </div>

      <Sheet open={addExerciseOpen} onClose={() => setAddExerciseOpen(false)} title="Add Exercise">
        <ExercisePickerList onSelect={addExercise} />
      </Sheet>

      {restSeconds != null && <RestTimerBar seconds={restSeconds} onDismiss={() => setRestSeconds(null)} />}
      {prInfo && (
        <PRToast
          exerciseName={prInfo.name}
          weight={prInfo.weight}
          reps={prInfo.reps}
          unit={data.settings.weightUnit}
          onDone={() => setPrInfo(null)}
        />
      )}
    </div>
  )
}
