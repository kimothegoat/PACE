import { NavLink } from 'react-router-dom'
import { Settings2 } from 'lucide-react'
import { NAV_ITEMS } from './nav'
import { PaceLogo } from '@/components/ui/Logo'
import { InstallButton } from './InstallButton'
import { useApp } from '@/state/AppContext'
import { initials } from '@/lib/dates'

export function Sidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { state } = useApp()
  const name = state?.profile.name?.trim() || 'Your profile'
  const goal = state?.profile.goal?.trim() || 'Set your focus in settings'

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line-soft bg-base-soft lg:flex">
      <div className="px-6 pt-7 pb-6">
        <PaceLogo />
      </div>

      <p className="px-6 pb-2 text-[11px] font-semibold tracking-[0.16em] text-faint uppercase">Workspace</p>
      <nav aria-label="Main navigation" className="scroll-slim flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-accent/12 text-ink'
                    : 'text-muted hover:bg-white/[0.04] hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-accent transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${isActive ? 'text-accent-hi' : 'text-faint group-hover:text-muted'}`}
                    strokeWidth={2}
                  />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="px-3 pb-3">
        <InstallButton />
      </div>

      <div className="border-t border-line-soft p-3">
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-white/[0.05]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/18 text-[12.5px] font-semibold text-accent-hi">
            {initials(name)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-medium text-ink">{name}</span>
            <span className="block truncate text-[11.5px] text-faint">{goal}</span>
          </span>
          <Settings2 className="h-4 w-4 shrink-0 text-faint" />
        </button>
      </div>
    </aside>
  )
}
