import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Zap } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { MuscleGroupGrid } from '../components/workout/MuscleGroupGrid'
import { ExercisePickerList } from '../components/exercise/ExercisePickerList'
import type { Exercise, MuscleGroup } from '../types'
import { getAllExercises } from '../services/exerciseCatalog'
import { buildWorkoutExercise } from '../services/workoutBuilder'
import { generateId } from '../utils/id'
import { todayISODate } from '../utils/dates'

export default function WorkoutStartPage() {
  const { data, setActiveWorkoutDraft } = useAppData()
  const navigate = useNavigate()
  const [step, setStep] = useState<'muscles' | 'exercises'>('muscles')
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([])
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([])

  useEffect(() => {
    if (data.activeWorkoutDraft) navigate('/workout/active', { replace: true })
  }, [data.activeWorkoutDraft, navigate])

  const allExercises = useMemo(() => getAllExercises(data.customExercises), [data.customExercises])

  function toggleMuscle(m: MuscleGroup) {
    setMuscleGroups((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))
  }

  function toggleExercise(ex: Exercise) {
    setSelectedExercises((prev) =>
      prev.some((e) => e.id === ex.id) ? prev.filter((e) => e.id !== ex.id) : [...prev, ex],
    )
  }

  function startWorkout(exercises: Exercise[], groups: MuscleGroup[], templateId?: string, templateName?: string) {
    const draft = {
      id: generateId(),
      date: todayISODate(),
      startTime: new Date().toISOString(),
      muscleGroups: groups,
      exercises: exercises.map((ex) => buildWorkoutExercise(ex.id, ex.name, data.workouts)),
      templateId,
      templateName,
    }
    setActiveWorkoutDraft(draft)
    navigate('/workout/active')
  }

  function startFromTemplate(templateId: string) {
    const template = data.templates.find((t) => t.id === templateId)
    if (!template) return
    const exercises = template.exerciseIds
      .map((id) => allExercises.find((e) => e.id === id))
      .filter((e): e is Exercise => !!e)
    startWorkout(exercises, template.muscleGroups, template.id, template.name)
  }

  if (step === 'exercises') {
    return (
      <div className="animate-[fade-in_0.2s_ease-out] pb-24">
        <PageHeader
          title="Select Exercises"
          subtitle={muscleGroups.join(' + ')}
          action={
            <button onClick={() => setStep('muscles')} className="text-sm font-medium text-(--color-accent)">
              Edit muscles
            </button>
          }
        />
        <ExercisePickerList
          initialMuscleFilter={muscleGroups.length === 1 ? muscleGroups[0] : 'All'}
          selectedIds={selectedExercises.map((e) => e.id)}
          onToggle={toggleExercise}
        />

        {selectedExercises.length > 0 && (
          <div className="fixed bottom-16 md:bottom-0 inset-x-0 md:left-64 z-30 px-4 pb-4 pt-3 bg-gradient-to-t from-(--color-bg) via-(--color-bg) to-transparent">
            <div className="max-w-3xl mx-auto">
              <Button
                size="lg"
                className="w-full shadow-lg"
                onClick={() => startWorkout(selectedExercises, muscleGroups)}
              >
                Start Workout ({selectedExercises.length} exercise{selectedExercises.length === 1 ? '' : 's'})
              </Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out]">
      <PageHeader title="Start Workout" subtitle="Select the muscle groups you're training" back />

      {data.templates.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-bold text-(--color-text-dim) mb-2 flex items-center gap-1.5">
            <Zap size={14} className="text-(--color-accent)" /> Quick Start
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {data.templates.map((t) => (
              <button
                key={t.id}
                onClick={() => startFromTemplate(t.id)}
                className="shrink-0 rounded-xl border border-(--color-border) bg-(--color-surface) px-4 py-3 text-left hover:border-(--color-accent) transition-colors"
              >
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-(--color-text-faint) mt-0.5">{t.exerciseIds.length} exercises</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">Muscle Groups</h2>
      <MuscleGroupGrid selected={muscleGroups} onToggle={toggleMuscle} />

      <Card className="mt-5 p-0 overflow-hidden">
        <Button
          size="lg"
          className="w-full rounded-2xl"
          disabled={muscleGroups.length === 0}
          onClick={() => setStep('exercises')}
        >
          Continue <ChevronRight size={20} />
        </Button>
      </Card>
    </div>
  )
}
