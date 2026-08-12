import { useMemo, useState } from 'react'
import { Check, Plus, Search, Star, X } from 'lucide-react'
import { useAppData } from '../../hooks/useAppData'
import { getAllExercises, searchExercises } from '../../services/exerciseCatalog'
import { EQUIPMENT_LIST, MUSCLE_GROUPS, type CustomExercise, type Equipment, type Exercise, type MuscleGroup } from '../../types'
import { AddCustomExerciseSheet } from './AddCustomExerciseSheet'
import { EmptyState } from '../ui/EmptyState'
import { Button } from '../ui/Button'

interface ExercisePickerListProps {
  initialMuscleFilter?: MuscleGroup | 'All'
  selectedIds?: string[]
  onToggle?: (exercise: Exercise) => void
  onSelect?: (exercise: Exercise) => void
}

export function ExercisePickerList({
  initialMuscleFilter = 'All',
  selectedIds = [],
  onToggle,
  onSelect,
}: ExercisePickerListProps) {
  const { data, toggleFavorite } = useAppData()
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup | 'All'>(initialMuscleFilter)
  const [equipment, setEquipment] = useState<Equipment | 'All'>('All')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [addSheetOpen, setAddSheetOpen] = useState(false)

  const allExercises = useMemo(() => getAllExercises(data.customExercises), [data.customExercises])

  const results = useMemo(
    () =>
      searchExercises(allExercises, {
        query,
        muscle,
        equipment,
        favoritesOnly,
        favoriteIds: data.favoriteExerciseIds,
      }).sort((a, b) => a.name.localeCompare(b.name)),
    [allExercises, query, muscle, equipment, favoritesOnly, data.favoriteExerciseIds],
  )

  function handleTap(exercise: Exercise) {
    if (onSelect) onSelect(exercise)
    else onToggle?.(exercise)
  }

  function handleCreated(exercise: CustomExercise) {
    setAddSheetOpen(false)
    handleTap(exercise)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-text-faint)" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search exercises..."
          className="w-full rounded-xl bg-(--color-surface-3) pl-10 pr-9 py-3 text-sm outline-none border border-transparent focus:border-(--color-accent)"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-(--color-text-faint)"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        <select
          value={muscle}
          onChange={(e) => setMuscle(e.target.value as MuscleGroup | 'All')}
          className="shrink-0 rounded-full bg-(--color-surface-3) px-3 py-1.5 text-xs font-medium outline-none border border-(--color-border)"
        >
          <option value="All">All Muscles</option>
          {MUSCLE_GROUPS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={equipment}
          onChange={(e) => setEquipment(e.target.value as Equipment | 'All')}
          className="shrink-0 rounded-full bg-(--color-surface-3) px-3 py-1.5 text-xs font-medium outline-none border border-(--color-border)"
        >
          <option value="All">All Equipment</option>
          {EQUIPMENT_LIST.map((eq) => (
            <option key={eq} value={eq}>
              {eq}
            </option>
          ))}
        </select>
        <button
          onClick={() => setFavoritesOnly((v) => !v)}
          className={`shrink-0 flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border ${
            favoritesOnly
              ? 'bg-(--color-accent-dim) border-(--color-accent) text-(--color-text)'
              : 'bg-(--color-surface-3) border-(--color-border) text-(--color-text-dim)'
          }`}
        >
          <Star size={12} fill={favoritesOnly ? 'currentColor' : 'none'} /> Favorites
        </button>
      </div>

      <button
        onClick={() => setAddSheetOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-dashed border-(--color-border-strong) px-4 py-3 text-sm font-semibold text-(--color-accent) hover:bg-(--color-accent-dim) transition-colors"
      >
        <Plus size={18} /> Add Custom Exercise
      </button>

      {results.length === 0 ? (
        <EmptyState
          title="No exercises found"
          description="Can't find what you're looking for?"
          action={
            <Button onClick={() => setAddSheetOpen(true)}>
              <Plus size={16} /> Add Custom Exercise
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-(--color-border)">
          {results.map((ex) => {
            const isSelected = selectedIds.includes(ex.id)
            const isFavorite = data.favoriteExerciseIds.includes(ex.id)
            return (
              <li key={ex.id}>
                <button
                  onClick={() => handleTap(ex)}
                  className="w-full flex items-center gap-3 py-3 text-left min-h-14"
                >
                  {onToggle && (
                    <span
                      className={`h-6 w-6 shrink-0 rounded-md border-2 flex items-center justify-center ${
                        isSelected ? 'bg-(--color-accent) border-(--color-accent)' : 'border-(--color-border-strong)'
                      }`}
                    >
                      {isSelected && <Check size={14} strokeWidth={3} className="text-white" />}
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {ex.name}
                      {'isCustom' in ex && <span className="ml-1.5 text-[10px] text-(--color-accent) font-bold">CUSTOM</span>}
                    </p>
                    <p className="text-xs text-(--color-text-faint)">
                      {ex.primaryMuscle} · {ex.equipment[0]}
                    </p>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={isFavorite ? 'Unfavorite' : 'Favorite'}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(ex.id)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.stopPropagation()
                        toggleFavorite(ex.id)
                      }
                    }}
                    className="shrink-0 p-2 -m-2 text-(--color-text-faint)"
                  >
                    <Star size={17} fill={isFavorite ? 'currentColor' : 'none'} className={isFavorite ? 'text-(--color-accent)' : ''} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <AddCustomExerciseSheet
        open={addSheetOpen}
        onClose={() => setAddSheetOpen(false)}
        initialName={query}
        onCreated={handleCreated}
      />
    </div>
  )
}
