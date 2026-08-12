import { EXERCISE_LIBRARY } from '../data/exercises'
import type { CustomExercise, Equipment, Exercise, MuscleGroup } from '../types'

export function getAllExercises(customExercises: CustomExercise[]): Exercise[] {
  return [...EXERCISE_LIBRARY, ...customExercises]
}

export function findExercise(id: string, customExercises: CustomExercise[]): Exercise | undefined {
  return getAllExercises(customExercises).find((e) => e.id === id)
}

export function exerciseDisplayName(id: string, customExercises: CustomExercise[], fallback?: string): string {
  return findExercise(id, customExercises)?.name ?? fallback ?? 'Unknown Exercise'
}

interface SearchFilters {
  query?: string
  muscle?: MuscleGroup | 'All'
  equipment?: Equipment | 'All'
  favoritesOnly?: boolean
  favoriteIds?: string[]
}

export function searchExercises(all: Exercise[], filters: SearchFilters): Exercise[] {
  const { query, muscle, equipment, favoritesOnly, favoriteIds = [] } = filters
  const q = query?.trim().toLowerCase()

  return all.filter((ex) => {
    if (q && !ex.name.toLowerCase().includes(q)) return false
    if (muscle && muscle !== 'All' && ex.primaryMuscle !== muscle && !ex.secondaryMuscles.includes(muscle)) {
      return false
    }
    if (equipment && equipment !== 'All' && !ex.equipment.includes(equipment)) return false
    if (favoritesOnly && !favoriteIds.includes(ex.id)) return false
    return true
  })
}

/** Basic similarity check for duplicate-protection UX (not fuzzy search grade, good enough for a warning). */
export function findSimilarExercise(name: string, all: Exercise[]): Exercise | undefined {
  const normalized = name.trim().toLowerCase()
  if (!normalized) return undefined
  const words = normalized.split(/\s+/).filter((w) => w.length > 2)
  return all.find((ex) => {
    const exName = ex.name.toLowerCase()
    if (exName === normalized) return true
    if (exName.includes(normalized) || normalized.includes(exName)) return true
    const matchCount = words.filter((w) => exName.includes(w)).length
    return words.length > 0 && matchCount === words.length
  })
}
