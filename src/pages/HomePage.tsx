import { Link, useNavigate } from 'react-router-dom'
import { Flame, Play, Scale, TrendingUp, Trophy, Weight } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { StatTile } from '../components/ui/StatTile'
import { EmptyState } from '../components/ui/EmptyState'
import { computeStreak, workoutsThisWeek } from '../services/analytics'
import { workoutVolume } from '../utils/calculations'
import { formatShortDate, todayISODate } from '../utils/dates'
import { WorkoutSummaryCard } from '../components/workout/WorkoutSummaryCard'

export default function HomePage() {
  const { data } = useAppData()
  const navigate = useNavigate()
  const { workouts, bodyWeightEntries, settings, activeWorkoutDraft } = data

  const today = todayISODate()
  const todaysWorkouts = workouts.filter((w) => w.date === today)
  const streak = computeStreak(workouts)
  const thisWeek = workoutsThisWeek(workouts)
  const weeklyVolume = thisWeek.reduce((sum, w) => sum + workoutVolume(w), 0)
  const currentWeight = bodyWeightEntries.length > 0 ? bodyWeightEntries[bodyWeightEntries.length - 1] : null
  const recentWorkouts = workouts.slice(0, 4)

  return (
    <div className="animate-[fade-in_0.25s_ease-out]">
      <div className="mb-6">
        <p className="text-sm text-(--color-text-faint) font-medium">
          {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight mt-0.5">Forge</h1>
      </div>

      {activeWorkoutDraft ? (
        <Card className="p-5 mb-5 border-(--color-accent)/40 bg-gradient-to-br from-(--color-accent)/15 to-(--color-surface)">
          <p className="text-xs font-bold uppercase tracking-wide text-(--color-accent)">Workout in progress</p>
          <h2 className="text-xl font-bold mt-1">{activeWorkoutDraft.muscleGroups.join(' + ') || 'Workout'}</h2>
          <p className="text-sm text-(--color-text-dim) mt-1">
            {activeWorkoutDraft.exercises.length} exercise{activeWorkoutDraft.exercises.length === 1 ? '' : 's'} ·{' '}
            {activeWorkoutDraft.exercises.reduce((s, e) => s + e.sets.filter((x) => x.completed).length, 0)} sets logged
          </p>
          <Button size="lg" className="w-full mt-4" onClick={() => navigate('/workout/active')}>
            <Play size={20} fill="currentColor" /> Continue Workout
          </Button>
        </Card>
      ) : (
        <>
          <Card className="p-5 mb-5">
            <p className="text-xs font-bold uppercase tracking-wide text-(--color-text-faint)">Today</p>
            {todaysWorkouts.length > 0 ? (
              <div className="mt-2 space-y-3">
                {todaysWorkouts.map((w) => (
                  <WorkoutSummaryCard key={w.id} workout={w} compact />
                ))}
              </div>
            ) : (
              <p className="text-sm text-(--color-text-dim) mt-1">No workout logged yet. Let's change that.</p>
            )}
            <Button size="lg" className="w-full mt-4" onClick={() => navigate('/workout')}>
              <Play size={20} fill="currentColor" /> Start Workout
            </Button>
          </Card>
        </>
      )}

      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatTile
          label="Streak"
          value={`${streak}d`}
          icon={<Flame size={16} className="text-(--color-accent)" />}
        />
        <StatTile label="Total Workouts" value={workouts.length} icon={<Trophy size={16} className="text-(--color-text-faint)" />} />
        <StatTile
          label="This Week"
          value={thisWeek.length}
          sub={`${Math.round(weeklyVolume).toLocaleString()} ${settings.weightUnit} volume`}
          icon={<TrendingUp size={16} className="text-(--color-text-faint)" />}
        />
        <StatTile
          label="Body Weight"
          value={currentWeight ? `${currentWeight.weight}${settings.weightUnit}` : '—'}
          sub={currentWeight ? formatShortDate(currentWeight.date) : 'Not logged'}
          icon={<Weight size={16} className="text-(--color-text-faint)" />}
        />
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-bold">Recent Workouts</h2>
        <Link to="/history" className="text-sm font-medium text-(--color-accent)">
          See all
        </Link>
      </div>

      {recentWorkouts.length === 0 ? (
        <EmptyState
          icon={<Scale size={40} strokeWidth={1.5} />}
          title="Your training journey starts here."
          description="Complete your first workout to see your progress."
        />
      ) : (
        <div className="space-y-3 mb-6">
          {recentWorkouts.map((w) => (
            <Link key={w.id} to={`/history/${w.id}`}>
              <WorkoutSummaryCard workout={w} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
