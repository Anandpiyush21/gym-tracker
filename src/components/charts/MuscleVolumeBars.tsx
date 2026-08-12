export function MuscleVolumeBars({ counts }: { counts: Record<string, number> }) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const max = Math.max(...entries.map(([, v]) => v), 1)

  if (entries.length === 0) {
    return <div className="py-8 text-center text-sm text-(--color-text-faint)">No sets logged yet.</div>
  }

  return (
    <div className="flex flex-col gap-2.5">
      {entries.map(([muscle, count]) => (
        <div key={muscle} className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-xs font-medium text-(--color-text-dim) truncate">{muscle}</span>
          <div className="flex-1 h-2.5 rounded-full bg-(--color-surface-3) overflow-hidden">
            <div
              className="h-full rounded-full bg-(--color-accent) transition-all duration-500"
              style={{ width: `${(count / max) * 100}%` }}
            />
          </div>
          <span className="w-8 shrink-0 text-xs font-semibold text-right tabular-nums">{count}</span>
        </div>
      ))}
    </div>
  )
}
