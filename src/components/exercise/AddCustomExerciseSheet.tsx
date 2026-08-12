import { useEffect, useMemo, useState } from 'react'
import { Sheet } from '../ui/Sheet'
import { Button } from '../ui/Button'
import { EQUIPMENT_LIST, MUSCLE_GROUPS, type CustomExercise, type Equipment, type Exercise, type MuscleGroup } from '../../types'
import { useAppData } from '../../hooks/useAppData'
import { findSimilarExercise, getAllExercises } from '../../services/exerciseCatalog'
import { AlertTriangle } from 'lucide-react'

export function AddCustomExerciseSheet({
  open,
  onClose,
  initialName = '',
  onCreated,
  editingExercise,
}: {
  open: boolean
  onClose: () => void
  initialName?: string
  onCreated: (exercise: CustomExercise) => void
  editingExercise?: CustomExercise
}) {
  const { data, addCustomExercise, updateCustomExercise } = useAppData()
  const [name, setName] = useState(initialName)
  const [primaryMuscle, setPrimaryMuscle] = useState<MuscleGroup>('Chest')
  const [equipment, setEquipment] = useState<Equipment>('Barbell')
  const [secondary, setSecondary] = useState<MuscleGroup[]>([])
  const [ignoreSimilar, setIgnoreSimilar] = useState(false)

  useEffect(() => {
    if (open && editingExercise) {
      setName(editingExercise.name)
      setPrimaryMuscle(editingExercise.primaryMuscle)
      setEquipment(editingExercise.equipment[0] ?? 'Barbell')
      setSecondary(editingExercise.secondaryMuscles)
    } else if (open && !editingExercise) {
      setName(initialName)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingExercise])

  const allExercises = useMemo(
    () => getAllExercises(data.customExercises).filter((e) => e.id !== editingExercise?.id),
    [data.customExercises, editingExercise],
  )
  const similar: Exercise | undefined = useMemo(
    () => (!editingExercise && name.trim().length > 2 ? findSimilarExercise(name, allExercises) : undefined),
    [name, allExercises, editingExercise],
  )

  function toggleSecondary(m: MuscleGroup) {
    setSecondary((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m]))
  }

  function reset() {
    setName(initialName)
    setPrimaryMuscle('Chest')
    setEquipment('Barbell')
    setSecondary([])
    setIgnoreSimilar(false)
  }

  function handleSubmit() {
    if (!name.trim()) return
    if (editingExercise) {
      updateCustomExercise(editingExercise.id, (e) => ({
        ...e,
        name: name.trim(),
        primaryMuscle,
        secondaryMuscles: secondary,
        equipment: [equipment],
      }))
      reset()
      onCreated({ ...editingExercise, name: name.trim(), primaryMuscle, secondaryMuscles: secondary, equipment: [equipment] })
      return
    }
    const created = addCustomExercise({
      name: name.trim(),
      primaryMuscle,
      secondaryMuscles: secondary,
      equipment: [equipment],
      movementType: 'Compound',
      category: 'Strength',
    })
    reset()
    onCreated(created)
  }

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title={editingExercise ? 'Edit Exercise' : 'Add Custom Exercise'}
    >
      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
            Exercise Name *
          </label>
          <input
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setIgnoreSimilar(false)
            }}
            placeholder="e.g. Single Arm Cable Chest Press"
            className="w-full rounded-xl bg-(--color-surface-3) px-4 py-3 text-sm outline-none border border-transparent focus:border-(--color-accent)"
          />
          {similar && !ignoreSimilar && (
            <div className="mt-2 flex items-start gap-2 rounded-xl bg-(--color-warning)/10 border border-(--color-warning)/30 p-3 text-xs text-(--color-text-dim)">
              <AlertTriangle size={15} className="text-(--color-warning) shrink-0 mt-0.5" />
              <div className="flex-1">
                <p>
                  A similar exercise already exists: <strong className="text-(--color-text)">{similar.name}</strong>
                </p>
                <div className="flex gap-2 mt-2">
                  <Button size="sm" variant="secondary" onClick={() => onCreated(similar as CustomExercise)}>
                    Use existing
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setIgnoreSimilar(true)}>
                    Create anyway
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
            Primary Muscle *
          </label>
          <select
            value={primaryMuscle}
            onChange={(e) => setPrimaryMuscle(e.target.value as MuscleGroup)}
            className="w-full rounded-xl bg-(--color-surface-3) px-4 py-3 text-sm outline-none border border-transparent focus:border-(--color-accent)"
          >
            {MUSCLE_GROUPS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
            Equipment *
          </label>
          <select
            value={equipment}
            onChange={(e) => setEquipment(e.target.value as Equipment)}
            className="w-full rounded-xl bg-(--color-surface-3) px-4 py-3 text-sm outline-none border border-transparent focus:border-(--color-accent)"
          >
            {EQUIPMENT_LIST.map((eq) => (
              <option key={eq} value={eq}>
                {eq}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-(--color-text-faint) mb-1.5">
            Secondary Muscles
          </label>
          <div className="flex flex-wrap gap-2">
            {MUSCLE_GROUPS.filter((m) => m !== primaryMuscle).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => toggleSecondary(m)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  secondary.includes(m)
                    ? 'bg-(--color-accent-dim) border-(--color-accent) text-(--color-text)'
                    : 'border-(--color-border) text-(--color-text-dim)'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 mt-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" disabled={!name.trim()} onClick={handleSubmit}>
            {editingExercise ? 'Save Changes' : 'Add Exercise'}
          </Button>
        </div>
      </div>
    </Sheet>
  )
}
