import type { Workout, WorkoutSet } from '../types'

export function setVolume(set: WorkoutSet): number {
  return set.weight * set.reps
}

export function exerciseVolume(sets: WorkoutSet[]): number {
  return sets.filter((s) => s.completed).reduce((sum, s) => sum + setVolume(s), 0)
}

export function workoutVolume(workout: Workout): number {
  return workout.exercises.reduce((sum, ex) => sum + exerciseVolume(ex.sets), 0)
}

export function workoutSetCount(workout: Workout): number {
  return workout.exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0)
}

/** Epley formula. This is an estimate, not a measured max. */
export function estimate1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0
  if (reps === 1) return weight
  return weight * (1 + reps / 30)
}

export function roundTo(value: number, decimals = 1): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

export function formatWeight(value: number, unit: 'kg' | 'lb'): string {
  const rounded = roundTo(value, value % 1 === 0 ? 0 : 1)
  return `${rounded}${unit}`
}

export const WEIGHT_STEP_KG = 2.5
export const MAX_WEIGHT_KG = 300

export function weightSteps(unit: 'kg' | 'lb'): number[] {
  const steps: number[] = []
  const step = unit === 'kg' ? 2.5 : 5
  const max = unit === 'kg' ? 300 : 660
  for (let w = 0; w <= max; w += step) steps.push(roundTo(w, 2))
  return steps
}

export function kgToLb(kg: number): number {
  return kg * 2.20462
}

export function lbToKg(lb: number): number {
  return lb / 2.20462
}
