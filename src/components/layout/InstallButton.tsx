import { useState } from 'react'
import { Check, Download, MonitorDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { promptInstall, useInstallState } from '@/lib/pwa'

function browserName(): 'chrome' | 'safari' | 'firefox' | 'other' {
  if (typeof navigator === 'undefined') return 'other'
  const ua = navigator.userAgent
  if (/Firefox\//.test(ua)) return 'firefox'
  if (/Chrome\//.test(ua) && !/Edg\//.test(ua) && !/OPR\//.test(ua)) return 'chrome'
  if (/Edg\//.test(ua)) return 'chrome'
  if (/Chrome\//.test(ua)) return 'chrome'
  if (/Safari\//.test(ua)) return 'safari'
  return 'other'
}

export function InstallButton() {
  const { canInstall, installed } = useInstallState()
  const { push } = useToast()
  const [guideOpen, setGuideOpen] = useState(false)

  async function handleClick() {
    if (installed) return
    const outcome = await promptInstall()
    if (outcome === 'accepted') {
      push('PACE was added to your desktop.', 'success')
      return
    }
    if (outcome === 'dismissed') return
    // Browser did not offer the native prompt — show step-by-step guidance instead.
    setGuideOpen(true)
  }

  if (installed) {
    return (
      <div className="flex w-full items-center gap-3 rounded-xl border border-success/25 bg-success/[0.07] px-3 py-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success/15 text-success">
          <Check className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-ink">Installed on desktop</span>
          <span className="block truncate text-[11px] text-faint">PACE is running as a desktop app</span>
        </span>
      </div>
    )
  }

  const browser = browserName()

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="group flex w-full items-center gap-3 rounded-xl border border-accent/25 bg-accent/[0.08] px-3 py-2.5 text-left transition-all duration-150 hover:border-accent/50 hover:bg-accent/[0.14]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/18 text-accent-hi">
          <Download className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-ink">Download for desktop</span>
          <span className="block truncate text-[11px] text-faint">
            {canInstall ? 'Install PACE as an app in one click' : 'Install PACE as a desktop app'}
          </span>
        </span>
      </button>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Download PACE on your desktop"
        description="PACE installs like a native app — pinned to your taskbar or dock, with its own window and offline support."
        size="sm"
        footer={
          <Button variant="primary" onClick={() => setGuideOpen(false)}>
            Got it
          </Button>
        }
      >
        <ol className="space-y-3 text-[13px] leading-relaxed text-muted">
          {(browser === 'firefox'
            ? [
                'Open this page in Chrome, Edge or another Chromium-based browser (Firefox does not support one-click web app installs).',
                'Click the install icon in the address bar, or open the browser menu and choose "Install PACE" / "Add to Home Screen".',
                'PACE opens in its own window and can be pinned to your taskbar or dock.',
              ]
            : browser === 'safari'
              ? [
                  'Click File in Safari’s menu bar (or the Share button on macOS), then choose "Add to Dock".',
                  'Confirm the name PACE and click Add — the app appears in your Dock and Applications folder.',
                  'PACE opens in its own window and works offline once loaded.',
                ]
              : [
                  'Click the install icon in the address bar (a small monitor with a down arrow), or open the browser menu (⋮ / …).',
                  'Choose "Install PACE" (Edge: Apps → Install this site as an app).',
                  'Confirm Install — PACE gets its own window and a shortcut on your taskbar, Start menu or desktop.',
                ]
          ).map((step, index) => (
            <li key={index} className="flex gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[11px] font-semibold text-accent-hi">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-line-soft bg-base-soft/70 p-3 text-[12px] leading-relaxed text-faint">
          <MonitorDown className="mt-0.5 h-4 w-4 shrink-0 text-accent-hi" />
          <span>
            Already installed? Launch PACE from your Start menu, Dock or desktop shortcut. Your saved tasks, French progress and workouts stay
            with you.
          </span>
        </p>
      </Modal>
    </>
  )
}
