import type { Workout, WorkoutExercise } from '../types'
import { generateId } from '../utils/id'
import { getPreviousPerformance } from './analytics'

export function buildWorkoutExercise(exerciseId: string, exerciseName: string, workouts: Workout[]): WorkoutExercise {
  const previous = getPreviousPerformance(exerciseId, workouts)

  const sets = previous && previous.length > 0
    ? previous.map((s, i) => ({
        id: generateId(),
        setNumber: i + 1,
        weight: s.weight,
        reps: s.reps,
        completed: false,
      }))
    : [{ id: generateId(), setNumber: 1, weight: 0, reps: 0, completed: false }]

  return {
    id: generateId(),
    exerciseId,
    exerciseName,
    sets,
  }
}
