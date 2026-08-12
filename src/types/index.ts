export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Legs'
  | 'Glutes'
  | 'Calves'
  | 'Abs'
  | 'Adductors'
  | 'Abductors'
  | 'Neck'
  | 'Full Body'
  | 'Cardio'

export type Equipment =
  | 'Barbell'
  | 'Dumbbell'
  | 'Cable'
  | 'Machine'
  | 'Smith Machine'
  | 'Bodyweight'
  | 'Kettlebell'
  | 'EZ Bar'
  | 'Bands'
  | 'Plate'
  | 'Other'

export type MovementType = 'Compound' | 'Isolation'

export type ExerciseCategory = 'Strength' | 'Cardio' | 'Mobility' | 'Bodyweight'

export interface Exercise {
  id: string
  name: string
  primaryMuscle: MuscleGroup
  secondaryMuscles: MuscleGroup[]
  equipment: Equipment[]
  movementType: MovementType
  category: ExerciseCategory
  instructions?: string[]
}

export interface CustomExercise extends Exercise {
  isCustom: true
  createdAt: string
}

export interface WorkoutSet {
  id: string
  setNumber: number
  weight: number
  reps: number
  completed: boolean
  timestamp?: string
  note?: string
}

export interface WorkoutExercise {
  id: string
  exerciseId: string
  exerciseName: string
  sets: WorkoutSet[]
  notes?: string
}

export interface Workout {
  id: string
  date: string
  startTime: string
  endTime?: string
  duration?: number
  muscleGroups: MuscleGroup[]
  exercises: WorkoutExercise[]
  notes?: string
  templateId?: string
  templateName?: string
}

export interface BodyWeightEntry {
  id: string
  date: string
  weight: number
  note?: string
}

export interface WorkoutTemplate {
  id: string
  name: string
  exerciseIds: string[]
  muscleGroups: MuscleGroup[]
  createdAt: string
}

export type WeightUnit = 'kg' | 'lb'
export type ThemeMode = 'dark' | 'light'

export interface UserSettings {
  weightUnit: WeightUnit
  defaultRestTimer: number
  theme: ThemeMode
}

export interface PersonalRecord {
  exerciseId: string
  maxWeight: { value: number; reps: number; date: string; workoutId: string }
  maxReps: { value: number; weight: number; date: string; workoutId: string }
  maxEstimated1RM: { value: number; date: string; workoutId: string }
  maxSetVolume: { value: number; date: string; workoutId: string }
}

export interface AppData {
  workouts: Workout[]
  bodyWeightEntries: BodyWeightEntry[]
  templates: WorkoutTemplate[]
  customExercises: CustomExercise[]
  favoriteExerciseIds: string[]
  settings: UserSettings
  activeWorkoutDraft?: ActiveWorkoutDraft
}

export interface ActiveWorkoutDraft {
  id: string
  date: string
  startTime: string
  muscleGroups: MuscleGroup[]
  exercises: WorkoutExercise[]
  notes?: string
  templateId?: string
  templateName?: string
  elapsedBeforePause?: number
  pausedAt?: string
}

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Forearms',
  'Legs',
  'Glutes',
  'Calves',
  'Abs',
  'Adductors',
  'Abductors',
  'Full Body',
]

export const EQUIPMENT_LIST: Equipment[] = [
  'Barbell',
  'Dumbbell',
  'Cable',
  'Machine',
  'Smith Machine',
  'Bodyweight',
  'Kettlebell',
  'EZ Bar',
  'Bands',
  'Plate',
  'Other',
]
