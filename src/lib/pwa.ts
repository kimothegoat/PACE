import { useEffect, useState } from 'react'

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

type Listener = () => void

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installedThisSession = false
const listeners = new Set<Listener>()

function emit() {
  listeners.forEach((listener) => listener())
}

/** Capture the browser's install prompt as early as possible (call once at startup). */
export function initInstallPrompt() {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    installedThisSession = true
    emit()
  })
}

export function isStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable'

export async function promptInstall(): Promise<InstallOutcome> {
  const event = deferredPrompt
  if (!event) return 'unavailable'
  deferredPrompt = null
  await event.prompt()
  const choice = await event.userChoice
  emit()
  return choice.outcome
}

export function useInstallState() {
  const [state, setState] = useState(() => ({
    canInstall: deferredPrompt !== null,
    installed: installedThisSession || isStandalone(),
  }))

  useEffect(() => {
    const update = () =>
      setState({
        canInstall: deferredPrompt !== null,
        installed: installedThisSession || isStandalone(),
      })
    listeners.add(update)
    update()
    return () => {
      listeners.delete(update)
    }
  }, [])

  return state
}
