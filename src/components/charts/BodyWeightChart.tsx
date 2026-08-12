import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { BodyWeightEntry } from '../../types'
import { formatShortDate } from '../../utils/dates'

export function BodyWeightChart({ entries, unit }: { entries: BodyWeightEntry[]; unit: string }) {
  if (entries.length === 0) return null

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={entries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#2a2a2e" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={(v) => formatShortDate(v)}
          tick={{ fill: '#6b6b70', fontSize: 10 }}
          axisLine={{ stroke: '#2a2a2e' }}
          tickLine={false}
          minTickGap={30}
        />
        <YAxis
          tick={{ fill: '#6b6b70', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={(v) => `${Math.round(v * 10) / 10}`}
          domain={['dataMin - 1', 'dataMax + 1']}
        />
        <Tooltip
          contentStyle={{ background: '#1c1c1f', border: '1px solid #2a2a2e', borderRadius: 12, fontSize: 12 }}
          labelFormatter={(v) => formatShortDate(v as string)}
          formatter={(value) => [`${value} ${unit}`, 'Weight']}
        />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#ed5b2f"
          strokeWidth={2.5}
          dot={{ r: 3, fill: '#ed5b2f', strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
