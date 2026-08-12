import type { Workout, WorkoutExercise, WorkoutSet } from '../types'
import { estimate1RM, setVolume, workoutVolume } from '../utils/calculations'
import { rangeStartDate, toISODate, type TimeRange } from '../utils/dates'

export interface ExerciseHistoryEntry {
  workout: Workout
  workoutExercise: WorkoutExercise
}

/** Workouts containing the given exercise, most recent first. */
export function getExerciseHistory(exerciseId: string, workouts: Workout[]): ExerciseHistoryEntry[] {
  const entries: ExerciseHistoryEntry[] = []
  for (const workout of workouts) {
    const we = workout.exercises.find((e) => e.exerciseId === exerciseId)
    if (we && we.sets.some((s) => s.completed)) {
      entries.push({ workout, workoutExercise: we })
    }
  }
  return entries.sort((a, b) => b.workout.date.localeCompare(a.workout.date) || (b.workout.startTime > a.workout.startTime ? 1 : -1))
}

export function getPreviousPerformance(
  exerciseId: string,
  workouts: Workout[],
  excludeWorkoutId?: string,
): WorkoutSet[] | null {
  const history = getExerciseHistory(exerciseId, workouts).filter((h) => h.workout.id !== excludeWorkoutId)
  if (history.length === 0) return null
  return history[0].workoutExercise.sets.filter((s) => s.completed)
}

export interface ExercisePRs {
  maxWeight: { value: number; reps: number; date: string } | null
  maxReps: { value: number; weight: number; date: string } | null
  maxEstimated1RM: { value: number; date: string } | null
  maxSetVolume: { value: number; date: string } | null
  totalVolume: number
  sessionCount: number
  lastPerformed: string | null
}

export function computeExercisePRs(exerciseId: string, workouts: Workout[]): ExercisePRs {
  const history = getExerciseHistory(exerciseId, workouts)
  const result: ExercisePRs = {
    maxWeight: null,
    maxReps: null,
    maxEstimated1RM: null,
    maxSetVolume: null,
    totalVolume: 0,
    sessionCount: history.length,
    lastPerformed: history[0]?.workout.date ?? null,
  }

  for (const { workout, workoutExercise } of history) {
    for (const set of workoutExercise.sets) {
      if (!set.completed) continue
      result.totalVolume += setVolume(set)

      if (!result.maxWeight || set.weight > result.maxWeight.value) {
        result.maxWeight = { value: set.weight, reps: set.reps, date: workout.date }
      }
      if (!result.maxReps || set.reps > result.maxReps.value) {
        result.maxReps = { value: set.reps, weight: set.weight, date: workout.date }
      }
      const e1rm = estimate1RM(set.weight, set.reps)
      if (!result.maxEstimated1RM || e1rm > result.maxEstimated1RM.value) {
        result.maxEstimated1RM = { value: e1rm, date: workout.date }
      }
      const vol = setVolume(set)
      if (!result.maxSetVolume || vol > result.maxSetVolume.value) {
        result.maxSetVolume = { value: vol, date: workout.date }
      }
    }
  }

  return result
}

export interface NewPRResult {
  weightPR: boolean
  repsPR: boolean
  estimated1RMPR: boolean
  set: WorkoutSet
}

/** Compare a just-completed set against PRs computed from all workouts EXCLUDING the current one. */
export function detectNewPRs(
  exerciseId: string,
  currentWorkoutId: string,
  set: WorkoutSet,
  allWorkouts: Workout[],
): NewPRResult | null {
  const priorWorkouts = allWorkouts.filter((w) => w.id !== currentWorkoutId)
  const prior = computeExercisePRs(exerciseId, priorWorkouts)

  const weightPR = !prior.maxWeight || set.weight > prior.maxWeight.value
  const repsAtSameWeight =
    !prior.maxWeight || (set.weight >= prior.maxWeight.value && set.reps > (prior.maxWeight?.reps ?? 0))
  const e1rm = estimate1RM(set.weight, set.reps)
  const estimated1RMPR = !prior.maxEstimated1RM || e1rm > prior.maxEstimated1RM.value

  if (!weightPR && !estimated1RMPR && !repsAtSameWeight) return null

  return {
    weightPR,
    repsPR: repsAtSameWeight && !weightPR,
    estimated1RMPR,
    set,
  }
}

export function filterWorkoutsByRange(workouts: Workout[], range: TimeRange): Workout[] {
  const start = rangeStartDate(range)
  if (!start) return workouts
  return workouts.filter((w) => w.date >= start)
}

export interface WeeklyVolumePoint {
  weekStart: string
  volume: number
}

export function weeklyVolumeSeries(workouts: Workout[], weeks = 12): WeeklyVolumePoint[] {
  const now = new Date()
  const points: WeeklyVolumePoint[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - now.getDay() - i * 7 + 1)
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 7)
    const weekStartISO = toISODate(weekStart)
    const weekEndISO = toISODate(weekEnd)
    const volume = workouts
      .filter((w) => w.date >= weekStartISO && w.date < weekEndISO)
      .reduce((sum, w) => sum + workoutVolume(w), 0)
    points.push({ weekStart: weekStartISO, volume })
  }
  return points
}

export function muscleGroupSetCounts(workouts: Workout[], exerciseMuscleLookup: Map<string, string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const workout of workouts) {
    for (const ex of workout.exercises) {
      const muscle = exerciseMuscleLookup.get(ex.exerciseId)
      if (!muscle) continue
      const completedSets = ex.sets.filter((s) => s.completed).length
      counts[muscle] = (counts[muscle] ?? 0) + completedSets
    }
  }
  return counts
}

export function computeStreak(workouts: Workout[]): number {
  if (workouts.length === 0) return 0
  const dates = Array.from(new Set(workouts.map((w) => w.date))).sort((a, b) => b.localeCompare(a))
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let streak = 0
  const cursor = new Date(today)

  const dateSet = new Set(dates)
  const todayISO = toISODate(cursor)
  const hasToday = dateSet.has(todayISO)
  if (!hasToday) {
    cursor.setDate(cursor.getDate() - 1)
  }

  for (;;) {
    const iso = toISODate(cursor)
    if (dateSet.has(iso)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export function workoutsThisWeek(workouts: Workout[]): Workout[] {
  const now = new Date()
  const start = new Date(now)
  start.setDate(now.getDate() - now.getDay() + 1)
  start.setHours(0, 0, 0, 0)
  const startISO = toISODate(start)
  return workouts.filter((w) => w.date >= startISO)
}
