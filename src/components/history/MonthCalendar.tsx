import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { toISODate } from '../../utils/dates'

export function MonthCalendar({
  markedDates,
  onSelectDate,
}: {
  markedDates: Set<string>
  onSelectDate: (iso: string) => void
}) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d
  })

  const { weeks, monthLabel } = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const firstDay = new Date(year, month, 1)
    const startOffset = (firstDay.getDay() + 6) % 7 // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells: (Date | null)[] = []
    for (let i = 0; i < startOffset; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
    while (cells.length % 7 !== 0) cells.push(null)

    const weeks: (Date | null)[][] = []
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

    return {
      weeks,
      monthLabel: firstDay.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    }
  }, [cursor])

  const today = toISODate(new Date())

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))}
          aria-label="Previous month"
          className="h-8 w-8 flex items-center justify-center rounded-full text-(--color-text-dim) hover:bg-(--color-surface-3)"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-bold">{monthLabel}</span>
        <button
          onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))}
          aria-label="Next month"
          className="h-8 w-8 flex items-center justify-center rounded-full text-(--color-text-dim) hover:bg-(--color-surface-3)"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-(--color-text-faint) mb-1">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weeks.flat().map((day, i) => {
          if (!day) return <div key={i} />
          const iso = toISODate(day)
          const marked = markedDates.has(iso)
          const isToday = iso === today
          return (
            <button
              key={i}
              onClick={() => marked && onSelectDate(iso)}
              disabled={!marked}
              className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium relative ${
                marked
                  ? 'bg-(--color-accent-dim) text-(--color-text) font-bold hover:bg-(--color-accent)/30'
                  : 'text-(--color-text-faint)'
              } ${isToday ? 'ring-1 ring-(--color-accent)' : ''}`}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
