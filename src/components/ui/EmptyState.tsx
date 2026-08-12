import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center text-center gap-3 py-14 px-6 animate-[fade-in_0.3s_ease-out]">
      {icon && <div className="text-(--color-text-faint)">{icon}</div>}
      <h3 className="text-base font-semibold text-(--color-text)">{title}</h3>
      {description && <p className="text-sm text-(--color-text-dim) max-w-xs">{description}</p>}
      {action}
    </div>
  )
}
