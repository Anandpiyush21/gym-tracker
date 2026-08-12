import { Link, useLocation } from 'react-router-dom'
import { NAV_ITEMS } from './navConfig'

export function BottomNav() {
  const { pathname } = useLocation()

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 border-t border-(--color-border) bg-(--color-surface)/95 backdrop-blur md:hidden pb-[env(safe-area-inset-bottom)]"
      aria-label="Primary"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <li key={to}>
              <Link
                to={to}
                className="flex flex-col items-center justify-center gap-1 py-2.5 min-h-14 text-[11px] font-medium transition-colors"
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  size={22}
                  strokeWidth={active ? 2.4 : 1.8}
                  className={active ? 'text-(--color-accent)' : 'text-(--color-text-faint)'}
                />
                <span className={active ? 'text-(--color-text)' : 'text-(--color-text-faint)'}>{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
