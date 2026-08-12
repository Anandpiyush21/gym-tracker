import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatShortDate } from '../../utils/dates'

interface Point {
  date: string
  value: number
}

export function ExerciseProgressChart({ data, unit, label }: { data: Point[]; unit: string; label: string }) {
  if (data.length < 2) {
    return (
      <div className="h-40 flex items-center justify-center text-sm text-(--color-text-faint)">
        Log a couple more sessions to see your {label.toLowerCase()} trend.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ed5b2f" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#ed5b2f" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#2a2a2e" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={(v) => formatShortDate(v)}
          tick={{ fill: '#6b6b70', fontSize: 11 }}
          axisLine={{ stroke: '#2a2a2e' }}
          tickLine={false}
          minTickGap={30}
        />
        <YAxis
          tick={{ fill: '#6b6b70', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={(v) => `${Math.round(v)}`}
          domain={['dataMin - 5', 'dataMax + 5']}
        />
        <Tooltip
          contentStyle={{
            background: '#1c1c1f',
            border: '1px solid #2a2a2e',
            borderRadius: 12,
            fontSize: 12,
          }}
          labelFormatter={(v) => formatShortDate(v as string)}
          formatter={(value) => [`${Math.round(Number(value) * 10) / 10} ${unit}`, label]}
        />
        <Area type="monotone" dataKey="value" stroke="#ed5b2f" strokeWidth={2.5} fill="url(#progressFill)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}
