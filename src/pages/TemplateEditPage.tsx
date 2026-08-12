import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { MuscleGroupGrid } from '../components/workout/MuscleGroupGrid'
import { ExercisePickerList } from '../components/exercise/ExercisePickerList'
import { getAllExercises } from '../services/exerciseCatalog'
import type { Exercise, MuscleGroup } from '../types'
import { X } from 'lucide-react'

export default function TemplateEditPage() {
  const { templateId } = useParams()
  const navigate = useNavigate()
  const { data, addTemplate, updateTemplate } = useAppData()

  const existing = templateId ? data.templates.find((t) => t.id === templateId) : undefined
  const isEditing = !!existing

  const allExercises = useMemo(() => getAllExercises(data.customExercises), [data.customExercises])

  const [name, setName] = useState(existing?.name ?? '')
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>(existing?.muscleGroups ?? [])
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>(() =>
    existing ? existing.exerciseIds.map((id) => allExercises.find((e) => e.id === id)).filter((e): e is Exercise => !!e) : [],
  )

  useEffect(() => {
    if (templateId && !existing) navigate('/templates', { replace: true })
  }, [templateId, existing, navigate])

  function toggleMuscle(m: MuscleGroup) {
    setMuscleGroups((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))
  }

  function toggleExercise(ex: Exercise) {
    setSelectedExercises((prev) =>
      prev.some((e) => e.id === ex.id) ? prev.filter((e) => e.id !== ex.id) : [...prev, ex],
    )
  }

  function handleSave() {
    if (!name.trim() || selectedExercises.length === 0) return
    if (isEditing) {
      updateTemplate(existing!.id, (t) => ({
        ...t,
        name: name.trim(),
        muscleGroups,
        exerciseIds: selectedExercises.map((e) => e.id),
      }))
    } else {
      addTemplate({ name: name.trim(), muscleGroups, exerciseIds: selectedExercises.map((e) => e.id) })
    }
    navigate('/templates')
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out] pb-28">
      <PageHeader title={isEditing ? 'Edit Template' : 'New Template'} back />

      <div className="mb-5">
        <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
          Template Name *
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Push Day"
          className="w-full rounded-xl bg-(--color-surface) border border-(--color-border) px-4 py-3 text-sm outline-none focus:border-(--color-accent)"
        />
      </div>

      <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">Muscle Groups</h2>
      <MuscleGroupGrid selected={muscleGroups} onToggle={toggleMuscle} />

      {selectedExercises.length > 0 && (
        <div className="mt-5">
          <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">
            Exercises ({selectedExercises.length})
          </h2>
          <Card className="p-2 divide-y divide-(--color-border)">
            {selectedExercises.map((ex) => (
              <div key={ex.id} className="flex items-center justify-between px-2 py-2.5">
                <span className="text-sm font-medium">{ex.name}</span>
                <button
                  onClick={() => toggleExercise(ex)}
                  aria-label="Remove"
                  className="h-7 w-7 flex items-center justify-center text-(--color-text-faint) hover:text-(--color-danger)"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </Card>
        </div>
      )}

      <h2 className="text-sm font-bold text-(--color-text-dim) mt-5 mb-2">Add Exercises</h2>
      <ExercisePickerList
        initialMuscleFilter={muscleGroups.length === 1 ? muscleGroups[0] : 'All'}
        selectedIds={selectedExercises.map((e) => e.id)}
        onToggle={toggleExercise}
      />

      <div className="fixed bottom-16 md:bottom-0 inset-x-0 md:left-64 z-30 px-4 pb-4 pt-3 bg-gradient-to-t from-(--color-bg) via-(--color-bg) to-transparent">
        <div className="max-w-3xl mx-auto">
          <Button
            size="lg"
            className="w-full shadow-lg"
            disabled={!name.trim() || selectedExercises.length === 0}
            onClick={handleSave}
          >
            {isEditing ? 'Save Changes' : 'Create Template'}
          </Button>
        </div>
      </div>
    </div>
  )
}
