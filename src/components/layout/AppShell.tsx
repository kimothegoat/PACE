import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { MobileNav } from './MobileNav'
import { SettingsModal } from './SettingsModal'
import { PaceLogo, PaceMark } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { useApp } from '@/state/AppContext'
import { initials } from '@/lib/dates'

export function AppShell() {
  const { state, loading, error, reload } = useApp()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const name = state?.profile.name?.trim() || 'Profile'

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-base" role="status" aria-live="polite">
        <PaceMark className="h-12 w-12 animate-pulse" />
        <p className="text-sm text-muted">Loading your PACE workspace…</p>
      </div>
    )
  }

  if (error || !state) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-base px-6 text-center">
        <PaceMark className="h-12 w-12" />
        <h1 className="text-lg font-semibold text-ink">PACE could not load your data</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted">{error ?? 'Unknown server error.'}</p>
        <Button variant="primary" icon={RotateCw} onClick={() => void reload()}>
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-base">
      <Sidebar onOpenSettings={() => setSettingsOpen(true)} />

      <div className="flex min-h-dvh flex-col lg:pl-[264px]">
        <header className="safe-top sticky top-0 z-30 flex items-center justify-between border-b border-line-soft bg-base/85 px-4 py-2.5 backdrop-blur-lg sm:px-6 lg:hidden">
          <PaceLogo compact />
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open profile and settings"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-[12px] font-semibold text-accent-hi"
          >
            {initials(name)}
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-5 pb-28 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12">
          <Outlet />
        </main>
      </div>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <MobileNav />
    </div>
  )
}
