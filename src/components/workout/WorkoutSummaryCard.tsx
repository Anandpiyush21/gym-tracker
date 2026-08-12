import { Clock, Layers } from 'lucide-react'
import type { Workout } from '../../types'
import { Card } from '../ui/Card'
import { workoutSetCount, workoutVolume } from '../../utils/calculations'
import { formatDurationHuman, formatShortDate } from '../../utils/dates'
import { useAppData } from '../../hooks/useAppData'

export function WorkoutSummaryCard({
  workout,
  compact = false,
}: {
  workout: Workout
  compact?: boolean
}) {
  const { data } = useAppData()
  const volume = Math.round(workoutVolume(workout))
  const sets = workoutSetCount(workout)

  return (
    <Card className={`${compact ? 'p-3.5' : 'p-4'} hover:border-(--color-border-strong) transition-colors`}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">
          {workout.templateName || workout.muscleGroups.join(' + ') || 'Workout'}
        </h3>
        {!compact && <span className="text-xs text-(--color-text-faint)">{formatShortDate(workout.date)}</span>}
      </div>
      <div className="flex items-center gap-4 mt-2 text-xs text-(--color-text-dim)">
        {workout.duration != null && (
          <span className="flex items-center gap-1">
            <Clock size={13} /> {formatDurationHuman(workout.duration)}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Layers size={13} /> {sets} sets
        </span>
        <span className="font-medium text-(--color-text)">
          {volume.toLocaleString()} {data.settings.weightUnit}
        </span>
      </div>
    </Card>
  )
}
