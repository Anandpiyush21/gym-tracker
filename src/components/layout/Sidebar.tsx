import { Link, useLocation } from 'react-router-dom'
import { NAV_ITEMS } from './navConfig'

export function Sidebar() {
  const { pathname } = useLocation()

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-(--color-border) bg-(--color-surface) px-4 py-6 gap-1">
      <div className="px-3 pb-6 flex items-center gap-2">
        <div className="h-9 w-9 rounded-xl bg-(--color-accent) flex items-center justify-center font-bold text-white text-lg">
          F
        </div>
        <span className="text-lg font-bold tracking-tight">Forge</span>
      </div>
      {NAV_ITEMS.map(({ to, label, icon: Icon, match }) => {
        const active = match(pathname)
        return (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              active
                ? 'bg-(--color-accent-dim) text-(--color-accent)'
                : 'text-(--color-text-dim) hover:bg-(--color-surface-2) hover:text-(--color-text)'
            }`}
          >
            <Icon size={19} strokeWidth={active ? 2.4 : 1.8} />
            {label}
          </Link>
        )
      })}
    </aside>
  )
}
