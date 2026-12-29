import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './nav'

export function MobileNav() {
  return (
    <nav
      aria-label="Primary navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-line-soft bg-base-soft/95 backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-6 px-1.5 pt-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-xl px-0.5 py-1.5 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-accent-hi' : 'text-faint hover:text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-accent/16' : 'bg-transparent'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  <span className="leading-none">{item.shortLabel}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
