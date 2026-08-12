import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { WeeklyVolumePoint } from '../../services/analytics'
import { formatShortDate } from '../../utils/dates'

export function WeeklyVolumeChart({ data, unit }: { data: WeeklyVolumePoint[]; unit: string }) {
  const hasData = data.some((d) => d.volume > 0)
  if (!hasData) {
    return (
      <div className="h-44 flex items-center justify-center text-sm text-(--color-text-faint)">
        No training volume logged yet.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#2a2a2e" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="weekStart"
          tickFormatter={(v) => formatShortDate(v)}
          tick={{ fill: '#6b6b70', fontSize: 10 }}
          axisLine={{ stroke: '#2a2a2e' }}
          tickLine={false}
          minTickGap={20}
        />
        <YAxis
          tick={{ fill: '#6b6b70', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={(v) => `${Math.round(v).toLocaleString()}`}
        />
        <Tooltip
          contentStyle={{ background: '#1c1c1f', border: '1px solid #2a2a2e', borderRadius: 12, fontSize: 12 }}
          labelFormatter={(v) => `Week of ${formatShortDate(v as string)}`}
          formatter={(value) => [`${Number(value).toLocaleString()} ${unit}`, 'Volume']}
        />
        <Bar dataKey="volume" fill="#ed5b2f" radius={[6, 6, 0, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  )
}
