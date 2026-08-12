import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { MonthCalendar } from '../components/history/MonthCalendar'
import { WorkoutSummaryCard } from '../components/workout/WorkoutSummaryCard'
import { formatMonthYear } from '../utils/dates'

export default function HistoryPage() {
  const { data } = useAppData()
  const navigate = useNavigate()
  const { workouts } = data

  const markedDates = useMemo(() => new Set(workouts.map((w) => w.date)), [workouts])

  const grouped = useMemo(() => {
    const groups = new Map<string, typeof workouts>()
    for (const w of workouts) {
      const key = formatMonthYear(w.date)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(w)
    }
    return Array.from(groups.entries())
  }, [workouts])

  function handleSelectDate(iso: string) {
    const match = workouts.find((w) => w.date === iso)
    if (match) navigate(`/history/${match.id}`)
  }

  if (workouts.length === 0) {
    return (
      <div>
        <PageHeader title="History" back />
        <EmptyState
          icon={<CalendarDays size={40} strokeWidth={1.5} />}
          title="No history yet."
          description="Complete a workout to start building your training log."
        />
      </div>
    )
  }

  return (
    <div className="animate-[fade-in_0.2s_ease-out] pb-8">
      <PageHeader title="History" back />

      <Card className="p-4 mb-6">
        <MonthCalendar markedDates={markedDates} onSelectDate={handleSelectDate} />
      </Card>

      {grouped.map(([month, items]) => (
        <div key={month} className="mb-5">
          <h2 className="text-sm font-bold text-(--color-text-dim) mb-2">{month}</h2>
          <div className="space-y-2.5">
            {items.map((w) => (
              <Link key={w.id} to={`/history/${w.id}`}>
                <WorkoutSummaryCard workout={w} />
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
