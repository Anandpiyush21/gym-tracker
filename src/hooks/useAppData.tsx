import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type {
  ActiveWorkoutDraft,
  AppData,
  BodyWeightEntry,
  CustomExercise,
  UserSettings,
  Workout,
  WorkoutTemplate,
} from '../types'
import { defaultAppData, loadAppData, saveAppData } from '../services/storage'
import { generateId } from '../utils/id'

interface AppDataContextValue {
  data: AppData
  setData: React.Dispatch<React.SetStateAction<AppData>>

  addWorkout: (workout: Workout) => void
  updateWorkout: (id: string, updater: (w: Workout) => Workout) => void
  deleteWorkout: (id: string) => void

  addBodyWeightEntry: (entry: Omit<BodyWeightEntry, 'id'>) => void
  deleteBodyWeightEntry: (id: string) => void

  addTemplate: (template: Omit<WorkoutTemplate, 'id' | 'createdAt'>) => void
  updateTemplate: (id: string, updater: (t: WorkoutTemplate) => WorkoutTemplate) => void
  deleteTemplate: (id: string) => void

  addCustomExercise: (exercise: Omit<CustomExercise, 'id' | 'isCustom' | 'createdAt'>) => CustomExercise
  updateCustomExercise: (id: string, updater: (e: CustomExercise) => CustomExercise) => void
  deleteCustomExercise: (id: string) => void

  toggleFavorite: (exerciseId: string) => void

  updateSettings: (updater: (s: UserSettings) => UserSettings) => void

  setActiveWorkoutDraft: (draft: ActiveWorkoutDraft | undefined) => void

  replaceAllData: (next: AppData) => void
  resetAllData: () => void
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData())

  useEffect(() => {
    saveAppData(data)
  }, [data])

  const addWorkout = useCallback((workout: Workout) => {
    setData((d) => ({ ...d, workouts: [workout, ...d.workouts] }))
  }, [])

  const updateWorkout = useCallback((id: string, updater: (w: Workout) => Workout) => {
    setData((d) => ({
      ...d,
      workouts: d.workouts.map((w) => (w.id === id ? updater(w) : w)),
    }))
  }, [])

  const deleteWorkout = useCallback((id: string) => {
    setData((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== id) }))
  }, [])

  const addBodyWeightEntry = useCallback((entry: Omit<BodyWeightEntry, 'id'>) => {
    setData((d) => ({
      ...d,
      bodyWeightEntries: [...d.bodyWeightEntries, { ...entry, id: generateId() }].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    }))
  }, [])

  const deleteBodyWeightEntry = useCallback((id: string) => {
    setData((d) => ({ ...d, bodyWeightEntries: d.bodyWeightEntries.filter((e) => e.id !== id) }))
  }, [])

  const addTemplate = useCallback((template: Omit<WorkoutTemplate, 'id' | 'createdAt'>) => {
    setData((d) => ({
      ...d,
      templates: [...d.templates, { ...template, id: generateId(), createdAt: new Date().toISOString() }],
    }))
  }, [])

  const updateTemplate = useCallback((id: string, updater: (t: WorkoutTemplate) => WorkoutTemplate) => {
    setData((d) => ({ ...d, templates: d.templates.map((t) => (t.id === id ? updater(t) : t)) }))
  }, [])

  const deleteTemplate = useCallback((id: string) => {
    setData((d) => ({ ...d, templates: d.templates.filter((t) => t.id !== id) }))
  }, [])

  const addCustomExercise = useCallback((exercise: Omit<CustomExercise, 'id' | 'isCustom' | 'createdAt'>) => {
    const newExercise: CustomExercise = {
      ...exercise,
      id: `custom-${generateId()}`,
      isCustom: true,
      createdAt: new Date().toISOString(),
    }
    setData((d) => ({ ...d, customExercises: [...d.customExercises, newExercise] }))
    return newExercise
  }, [])

  const updateCustomExercise = useCallback((id: string, updater: (e: CustomExercise) => CustomExercise) => {
    setData((d) => ({
      ...d,
      customExercises: d.customExercises.map((e) => (e.id === id ? updater(e) : e)),
    }))
  }, [])

  const deleteCustomExercise = useCallback((id: string) => {
    setData((d) => ({ ...d, customExercises: d.customExercises.filter((e) => e.id !== id) }))
  }, [])

  const toggleFavorite = useCallback((exerciseId: string) => {
    setData((d) => ({
      ...d,
      favoriteExerciseIds: d.favoriteExerciseIds.includes(exerciseId)
        ? d.favoriteExerciseIds.filter((id) => id !== exerciseId)
        : [...d.favoriteExerciseIds, exerciseId],
    }))
  }, [])

  const updateSettings = useCallback((updater: (s: UserSettings) => UserSettings) => {
    setData((d) => ({ ...d, settings: updater(d.settings) }))
  }, [])

  const setActiveWorkoutDraft = useCallback((draft: ActiveWorkoutDraft | undefined) => {
    setData((d) => ({ ...d, activeWorkoutDraft: draft }))
  }, [])

  const replaceAllData = useCallback((next: AppData) => {
    setData(next)
  }, [])

  const resetAllData = useCallback(() => {
    setData(defaultAppData())
  }, [])

  const value = useMemo<AppDataContextValue>(
    () => ({
      data,
      setData,
      addWorkout,
      updateWorkout,
      deleteWorkout,
      addBodyWeightEntry,
      deleteBodyWeightEntry,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addCustomExercise,
      updateCustomExercise,
      deleteCustomExercise,
      toggleFavorite,
      updateSettings,
      setActiveWorkoutDraft,
      replaceAllData,
      resetAllData,
    }),
    [
      data,
      addWorkout,
      updateWorkout,
      deleteWorkout,
      addBodyWeightEntry,
      deleteBodyWeightEntry,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addCustomExercise,
      updateCustomExercise,
      deleteCustomExercise,
      toggleFavorite,
      updateSettings,
      setActiveWorkoutDraft,
      replaceAllData,
      resetAllData,
    ],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
