import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { StatTile } from '../components/ui/StatTile'
import { EmptyState } from '../components/ui/EmptyState'
import { WeeklyVolumeChart } from '../components/charts/WeeklyVolumeChart'
import { MuscleVolumeBars } from '../components/charts/MuscleVolumeBars'
import { WorkoutHeatmap } from '../components/charts/WorkoutHeatmap'
import { computeExercisePRs, muscleGroupSetCounts, weeklyVolumeSeries, workoutsThisWeek } from '../services/analytics'
import { getAllExercises } from '../services/exerciseCatalog'
import { workoutVolume } from '../utils/calculations'

export default function ProgressPage() {
  const { data } = useAppData()
  const { workouts, customExercises, settings } = data
  const unit = settings.weightUnit

  const weeklyVolume = useMemo(() => weeklyVolumeSeries(workouts, 12), [workouts])
  const totalVolume = useMemo(() => workouts.reduce((s, w) => s + workoutVolume(w), 0), [workouts])
  const totalSets = useMemo(
    () => workouts.reduce((s, w) => s + w.exercises.reduce((s2, e) => s2 + e.sets.filter((x) => x.completed).length, 0), 0),
    [workouts],
  )
  const thisWeek = workoutsThisWeek(workouts)

  const exerciseMuscleLookup = useMemo(() => {
    const all = getAllExercises(customExercises)
    return new Map(all.map((e) => [e.id, e.primaryMuscle as string]))
  }, [customExercises])

  const muscleCounts = useMemo(() => muscleGroupSetCounts(workouts, exerciseMuscleLookup), [workouts, exerciseMuscleLookup])

  const workoutDates = useMemo(() => Array.from(new Set(workouts.map((w) => w.date))), [workouts])

  const strongestExercises = useMemo(() => {
    const all = getAllExercises(customExercises)
    const withData = all
      .map((ex) => ({ ex, prs: computeExercisePRs(ex.id, workouts) }))
      .filter((x) => x.prs.sessionCount > 0 && x.prs.maxEstimated1RM)
      .sort((a, b) => (b.prs.maxEstimated1RM?.value ?? 0) - (a.prs.maxEstimated1RM?.value ?? 0))
      .slice(0, 5)
    return withData
  }, [customExercises, workouts])

  if (workouts.length === 0) {
    return (
      <div>
        <PageHeader title="Progress" />
        <EmptyState
          icon={<Trophy size={40} strokeWidth={1.5} />}
          title="Your training journey starts here."
          description="Complete your first workout to see your progress."
        />
      </div>
    )
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out] pb-8">
      <PageHeader title="Progress" subtitle="Your strength trends over time" />

      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatTile label="Total Workouts" value={workouts.length} />
        <StatTile label="Total Sets" value={totalSets} />
        <StatTile label="Total Volume" value={`${Math.round(totalVolume).toLocaleString()}${unit}`} />
        <StatTile label="This Week" value={thisWeek.length} sub="workouts" />
      </div>

      <Card className="p-4 mb-4">
        <p className="text-sm font-bold mb-1">Weekly Volume</p>
        <WeeklyVolumeChart data={weeklyVolume} unit={unit} />
      </Card>

      <Card className="p-4 mb-4">
        <p className="text-sm font-bold mb-3">Training Frequency</p>
        <WorkoutHeatmap workoutDates={workoutDates} />
      </Card>

      <Card className="p-4 mb-4">
        <p className="text-sm font-bold mb-3">Muscle Group Volume (sets)</p>
        <MuscleVolumeBars counts={muscleCounts} />
      </Card>

      {strongestExercises.length > 0 && (
        <Card className="p-4">
          <p className="text-sm font-bold mb-3">Strongest Exercises</p>
          <div className="flex flex-col divide-y divide-(--color-border)">
            {strongestExercises.map(({ ex, prs }) => (
              <Link
                key={ex.id}
                to={`/exercises/${ex.id}`}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <span className="text-sm font-medium">{ex.name}</span>
                <span className="text-sm font-bold tabular-nums text-(--color-accent)">
                  {Math.round(prs.maxEstimated1RM?.value ?? 0)}
                  {unit} <span className="text-(--color-text-faint) font-normal text-xs">e1RM</span>
                </span>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
