import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppDataProvider } from './hooks/useAppData'
import { AppShell } from './components/layout/AppShell'
import { ThemeEffect } from './components/ThemeEffect'
import HomePage from './pages/HomePage'
import WorkoutStartPage from './pages/WorkoutStartPage'
import ActiveWorkoutPage from './pages/ActiveWorkoutPage'
import ExerciseLibraryPage from './pages/ExerciseLibraryPage'
import HistoryPage from './pages/HistoryPage'
import TemplatesPage from './pages/TemplatesPage'
import SettingsPage from './pages/SettingsPage'

const ExerciseDetailPage = lazy(() => import('./pages/ExerciseDetailPage'))
const ProgressPage = lazy(() => import('./pages/ProgressPage'))
const BodyWeightPage = lazy(() => import('./pages/BodyWeightPage'))
const WorkoutDetailPage = lazy(() => import('./pages/WorkoutDetailPage'))
const TemplateEditPage = lazy(() => import('./pages/TemplateEditPage'))

export default function App() {
  return (
    <AppDataProvider>
      <ThemeEffect />
      <HashRouter>
        <AppShell>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/workout" element={<WorkoutStartPage />} />
              <Route path="/workout/active" element={<ActiveWorkoutPage />} />
              <Route path="/exercises" element={<ExerciseLibraryPage />} />
              <Route path="/exercises/:exerciseId" element={<ExerciseDetailPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/bodyweight" element={<BodyWeightPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/history/:workoutId" element={<WorkoutDetailPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/templates/:templateId" element={<TemplateEditPage />} />
              <Route path="/templates/new" element={<TemplateEditPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppShell>
      </HashRouter>
    </AppDataProvider>
  )
}
