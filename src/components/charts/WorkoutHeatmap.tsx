import { useMemo } from 'react'
import { addDays, startOfWeek, toISODate } from '../../utils/dates'

export function WorkoutHeatmap({ workoutDates, weeks = 18 }: { workoutDates: string[]; weeks?: number }) {
  const dateSet = useMemo(() => new Set(workoutDates), [workoutDates])

  const columns = useMemo(() => {
    const today = new Date()
    const thisWeekStart = startOfWeek(today)
    const firstWeekStart = addDays(thisWeekStart, -(weeks - 1) * 7)

    const cols: Date[][] = []
    for (let w = 0; w < weeks; w++) {
      const weekStart = addDays(firstWeekStart, w * 7)
      const days: Date[] = []
      for (let d = 0; d < 7; d++) days.push(addDays(weekStart, d))
      cols.push(days)
    }
    return cols
  }, [weeks])

  return (
    <div className="overflow-x-auto -mx-1 px-1">
      <div className="flex gap-1 w-max">
        {columns.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => {
              const iso = toISODate(day)
              const active = dateSet.has(iso)
              const future = day > new Date()
              return (
                <div
                  key={di}
                  title={iso}
                  className={`h-3 w-3 rounded-[3px] ${
                    future
                      ? 'bg-transparent'
                      : active
                        ? 'bg-(--color-accent)'
                        : 'bg-(--color-surface-3)'
                  }`}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
