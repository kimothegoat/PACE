import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Select, TextInput } from '@/components/ui/Form'
import { useApp } from '@/state/AppContext'
import { useToast } from '@/components/ui/Toast'
import { WEEK_ORDER } from '@/lib/dates'
import { COMMITMENT_KINDS } from '@/lib/labels'
import type { Commitment } from '@/lib/types'

interface CommitmentFormModalProps {
  open: boolean
  onClose: () => void
  editing?: Commitment | null
}

const KIND_LABELS: Record<string, string> = {
  school: 'School',
  work: 'Work',
  personal: 'Personal',
  other: 'Other',
}

export function CommitmentFormModal({ open, onClose, editing }: CommitmentFormModalProps) {
  const { saveCommitment } = useApp()
  const { push } = useToast()

  const [title, setTitle] = useState('')
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5])
  const [start, setStart] = useState('08:30')
  const [end, setEnd] = useState('15:30')
  const [kind, setKind] = useState('school')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (editing) {
      setTitle(editing.title)
      setDays(editing.days)
      setStart(editing.start)
      setEnd(editing.end)
      setKind(editing.kind)
    } else {
      setTitle('')
      setDays([1, 2, 3, 4, 5])
      setStart('08:30')
      setEnd('15:30')
      setKind('school')
    }
  }, [open, editing])

  function toggleDay(day: number) {
    setDays((current) =>
      current.includes(day) ? current.filter((item) => item !== day) : [...current, day].sort((a, b) => a - b),
    )
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      push('Give the commitment a name, e.g. School.', 'error')
      return
    }
    if (!days.length) {
      push('Pick at least one weekday.', 'error')
      return
    }
    if (end <= start) {
      push('The end time should be after the start time.', 'error')
      return
    }
    setSaving(true)
    const ok = await saveCommitment(
      { title: cleanTitle.slice(0, 80), days, start, end, kind },
      editing?.id,
    )
    setSaving(false)
    if (ok) {
      push(editing ? 'Commitment updated.' : 'Fixed commitment saved.', 'success')
      onClose()
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit commitment' : 'Add a fixed commitment'}
      description="Recurring blocks like school, work or family dinner. Auto-schedule plans tasks around them."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="commitment-form" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save commitment' : 'Add commitment'}
          </Button>
        </>
      }
    >
      <form id="commitment-form" onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name">
          <TextInput
            data-autofocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            placeholder="e.g. School"
          />
        </Field>

        <div>
          <span className="mb-1.5 block text-[12.5px] font-medium text-muted">Days</span>
          <div className="flex flex-wrap gap-1.5">
            {WEEK_ORDER.map((day) => {
              const active = days.includes(day.jsDay)
              return (
                <button
                  key={day.jsDay}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleDay(day.jsDay)}
                  className={`h-9 w-10 rounded-lg border text-[12.5px] font-medium transition ${
                    active
                      ? 'border-accent/55 bg-accent/15 text-accent-hi'
                      : 'border-line bg-base-soft text-muted hover:border-accent/35 hover:text-ink'
                  }`}
                >
                  {day.short}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Starts">
            <TextInput type="time" value={start} onChange={(event) => setStart(event.target.value)} />
          </Field>
          <Field label="Ends">
            <TextInput type="time" value={end} onChange={(event) => setEnd(event.target.value)} />
          </Field>
          <Field label="Type">
            <Select value={kind} onChange={(event) => setKind(event.target.value)}>
              {COMMITMENT_KINDS.map((item) => (
                <option key={item} value={item}>
                  {KIND_LABELS[item]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </form>
    </Modal>
  )
}
