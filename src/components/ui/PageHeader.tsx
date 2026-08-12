import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

export function PageHeader({
  title,
  subtitle,
  back,
  action,
}: {
  title: ReactNode
  subtitle?: ReactNode
  back?: boolean
  action?: ReactNode
}) {
  const navigate = useNavigate()
  return (
    <div className="flex items-start justify-between gap-3 mb-5">
      <div className="flex items-start gap-2 min-w-0">
        {back && (
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="mt-0.5 shrink-0 h-9 w-9 -ml-1.5 flex items-center justify-center rounded-full text-(--color-text-dim) hover:bg-(--color-surface-2) hover:text-(--color-text)"
          >
            <ChevronLeft size={22} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight truncate">{title}</h1>
          {subtitle && <p className="text-sm text-(--color-text-dim) mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}
