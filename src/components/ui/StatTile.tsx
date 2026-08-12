import type { ReactNode } from 'react'

export function StatTile({
  label,
  value,
  sub,
  icon,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-(--color-border) bg-(--color-surface) p-4 flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-(--color-text-faint)">{label}</span>
        {icon}
      </div>
      <span className="text-2xl font-bold tabular-nums leading-tight">{value}</span>
      {sub && <span className="text-xs text-(--color-text-dim)">{sub}</span>}
    </div>
  )
}
