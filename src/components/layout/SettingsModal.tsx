import { useEffect, useState } from 'react'
import { KeyRound, RefreshCcw, Save, ShieldCheck } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, TextInput, Toggle } from '@/components/ui/Form'
import { useApp } from '@/state/AppContext'
import { useToast } from '@/components/ui/Toast'

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, assistant, assistantChecked, updateProfile, updateSettings, resetData } = useApp()
  const { push } = useToast()

  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [dayStart, setDayStart] = useState('07:30')
  const [dayEnd, setDayEnd] = useState('22:30')
  const [focusTarget, setFocusTarget] = useState('180')
  const [saving, setSaving] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    if (!open || !state) return
    setName(state.profile.name)
    setGoal(state.profile.goal)
    setDayStart(state.settings.dayStart)
    setDayEnd(state.settings.dayEnd)
    setFocusTarget(String(state.settings.focusTargetMinutes))
    setConfirmReset(false)
  }, [open, state])

  if (!state) return null

  async function handleSave() {
    const cleanName = name.trim().slice(0, 60)
    if (!cleanName) {
      push('Add a name so PACE can greet you properly.', 'error')
      return
    }
    if (dayEnd <= dayStart) {
      push('Your day should end after it starts.', 'error')
      return
    }
    setSaving(true)
    await updateProfile({ name: cleanName, goal: goal.trim().slice(0, 140) })
    await updateSettings({
      dayStart,
      dayEnd,
      focusTargetMinutes: Math.min(720, Math.max(30, Number(focusTarget) || 180)),
    })
    setSaving(false)
    push('Profile and schedule settings saved.', 'success')
    onClose()
  }

  async function handleToggleSample(checked: boolean) {
    await updateSettings({ showSampleData: checked })
    push(checked ? 'Sample data is visible again.' : 'Sample data hidden — only your saved data is shown.', 'info')
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Profile & settings"
      description="Personalise how PACE greets you and plans your day."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" icon={Save} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name">
            <TextInput value={name} onChange={(event) => setName(event.target.value)} maxLength={60} placeholder="e.g. Alex" />
          </Field>
          <Field label="What are you focusing on?" hint="Shown under your profile in the sidebar.">
            <TextInput
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              maxLength={140}
              placeholder="e.g. Balance study, French and fitness"
            />
          </Field>
        </section>

        <section>
          <h3 className="text-[13px] font-semibold tracking-wide text-muted uppercase">Planning window</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <Field label="Day starts">
              <TextInput type="time" value={dayStart} onChange={(event) => setDayStart(event.target.value)} />
            </Field>
            <Field label="Day ends">
              <TextInput type="time" value={dayEnd} onChange={(event) => setDayEnd(event.target.value)} />
            </Field>
            <Field label="Daily focus target (min)">
              <TextInput
                type="number"
                min={30}
                max={720}
                step={15}
                value={focusTarget}
                onChange={(event) => setFocusTarget(event.target.value)}
              />
            </Field>
          </div>
          <p className="mt-2 text-[12px] leading-snug text-faint">
            Auto-schedule places tasks inside this window around your fixed commitments.
          </p>
        </section>

        <section className="rounded-xl border border-line-soft bg-base-soft/70 p-4">
          <Toggle
            checked={state.settings.showSampleData}
            onChange={handleToggleSample}
            label="Show sample data"
            description="Built-in example tasks and commitments appear with a dashed Sample badge. They are never saved to your profile."
          />
        </section>

        <section className="rounded-xl border border-line-soft bg-base-soft/70 p-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <KeyRound className="h-4 w-4 text-accent-hi" />
            PACE Assistant connection
          </div>
          {!assistantChecked ? (
            <p className="mt-2 text-[12.5px] text-muted">Checking server configuration…</p>
          ) : assistant?.configured ? (
            <p className="mt-2 flex items-start gap-2 text-[12.5px] leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>
                Connected on the server to <span className="text-ink">{assistant.provider}</span> using{' '}
                <span className="text-ink">{assistant.model}</span>. Your key stays on the server and is never sent to the browser.
              </span>
            </p>
          ) : (
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              Not connected yet. Add the <code className="rounded bg-white/[0.06] px-1 py-0.5 text-[11.5px] text-ink">OPENAI_API_KEY</code>{' '}
              environment variable in Settings → Environment variables and redeploy to turn on live assistant replies. Until then the
              assistant page honestly shows that no AI is connected.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-danger/25 bg-danger/[0.06] p-4">
          <h3 className="text-[13px] font-semibold text-[#ffd1d1]">Reset saved data</h3>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
            Clears your saved tasks, commitments, French progress and workout log on this server. The built-in sample data is not affected.
          </p>
          <div className="mt-3">
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  icon={RefreshCcw}
                  onClick={async () => {
                    await resetData()
                    setConfirmReset(false)
                    onClose()
                  }}
                >
                  Yes, clear my saved data
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                  Keep it
                </Button>
              </div>
            ) : (
              <Button variant="danger" size="sm" icon={RefreshCcw} onClick={() => setConfirmReset(true)}>
                Reset saved data…
              </Button>
            )}
          </div>
        </section>
      </div>
    </Modal>
  )
}
