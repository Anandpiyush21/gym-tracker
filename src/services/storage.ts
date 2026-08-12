import type { AppData, UserSettings } from '../types'

const STORAGE_KEY = 'forge.gym-tracker.data.v1'

export const DEFAULT_SETTINGS: UserSettings = {
  weightUnit: 'kg',
  defaultRestTimer: 90,
  theme: 'dark',
}

export function defaultAppData(): AppData {
  return {
    workouts: [],
    bodyWeightEntries: [],
    templates: [],
    customExercises: [],
    favoriteExerciseIds: [],
    settings: { ...DEFAULT_SETTINGS },
  }
}

function isValidAppData(data: unknown): data is AppData {
  if (!data || typeof data !== 'object') return false
  const d = data as Partial<AppData>
  return (
    Array.isArray(d.workouts) &&
    Array.isArray(d.bodyWeightEntries) &&
    Array.isArray(d.templates) &&
    Array.isArray(d.customExercises) &&
    Array.isArray(d.favoriteExerciseIds) &&
    typeof d.settings === 'object'
  )
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultAppData()
    const parsed = JSON.parse(raw)
    if (!isValidAppData(parsed)) {
      console.warn('Forge: stored data failed validation, resetting to defaults.')
      return defaultAppData()
    }
    return {
      ...defaultAppData(),
      ...parsed,
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
    }
  } catch (err) {
    console.error('Forge: failed to parse stored data, resetting to defaults.', err)
    return defaultAppData()
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (err) {
    console.error('Forge: failed to save data to localStorage.', err)
  }
}

export function clearAppData(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function exportAppDataFile(data: AppData): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'forge-gym-tracker',
    version: 1,
    data,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const dateStr = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `gym-tracker-backup-${dateStr}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function parseImportFile(file: File): Promise<AppData> {
  const text = await file.text()
  const parsed = JSON.parse(text)
  const candidate = parsed?.data ?? parsed
  if (!isValidAppData(candidate)) {
    throw new Error('This file does not look like a valid Forge backup.')
  }
  return {
    ...defaultAppData(),
    ...candidate,
    settings: { ...DEFAULT_SETTINGS, ...candidate.settings },
  }
}
