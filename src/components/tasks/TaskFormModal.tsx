import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, SegmentedControl, Select, TextArea, TextInput } from '@/components/ui/Form'
import { useApp } from '@/state/AppContext'
import { useToast } from '@/components/ui/Toast'
import { CATEGORY_META, PRIORITIES, PRIORITY_META, TASK_CATEGORIES } from '@/lib/labels'
import type { Priority, Task, TaskCategory } from '@/lib/types'
import { addDays, toISO } from '@/lib/dates'

interface TaskFormModalProps {
  open: boolean
  onClose: () => void
  /** When set, the form edits this saved task instead of creating a new one. */
  editing?: Task | null
  defaults?: { date?: string; start?: string; title?: string; durationMin?: number; priority?: Priority; category?: TaskCategory; notes?: string }
}

export function TaskFormModal({ open, onClose, editing, defaults }: TaskFormModalProps) {
  const { saveTask } = useApp()
  const { push } = useToast()

  const [title, setTitle] = useState('')
  const [date, setDate] = useState(toISO(new Date()))
  const [start, setStart] = useState('09:00')
  const [duration, setDuration] = useState('30')
  const [priority, setPriority] = useState<Priority>('medium')
  const [category, setCategory] = useState<TaskCategory>('study')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    const today = toISO(new Date())
    if (editing) {
      setTitle(editing.title)
      setDate(editing.date)
      setStart(editing.start)
      setDuration(String(editing.durationMin))
      setPriority(editing.priority)
      setCategory(editing.category)
      setNotes(editing.notes)
    } else {
      setTitle(defaults?.title ?? '')
      setDate(defaults?.date ?? today)
      setStart(defaults?.start ?? '09:00')
      setDuration(String(defaults?.durationMin ?? 30))
      setPriority(defaults?.priority ?? 'medium')
      setCategory(defaults?.category ?? 'study')
      setNotes(defaults?.notes ?? '')
    }
  }, [open, editing, defaults])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      push('Give the task a short title first.', 'error')
      return
    }
    if (!date) {
      push('Pick a date for this task.', 'error')
      return
    }
    const minutes = Number(duration)
    if (!Number.isFinite(minutes) || minutes < 5 || minutes > 480) {
      push('Duration should be between 5 and 480 minutes.', 'error')
      return
    }
    setSaving(true)
    const ok = await saveTask(
      {
        title: cleanTitle.slice(0, 120),
        date,
        start,
        durationMin: Math.round(minutes),
        priority,
        category,
        notes: notes.trim().slice(0, 600),
      },
      editing?.id,
    )
    setSaving(false)
    if (ok) {
      push(editing ? 'Task updated.' : 'Task added to your saved plan.', 'success')
      onClose()
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit task' : 'Add a task'}
      description={editing ? 'Changes are saved to your profile.' : 'Saved to your profile on the PACE server.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="task-form" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save task' : 'Add task'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
        <Field label="Task title">
          <TextInput
            data-autofocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            placeholder="e.g. French: 10 min listening practice"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date">
            <TextInput type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Start time">
            <TextInput type="time" value={start} onChange={(event) => setStart(event.target.value)} />
          </Field>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Today', value: toISO(new Date()) },
            { label: 'Tomorrow', value: toISO(addDays(new Date(), 1)) },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setDate(option.value)}
              className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition ${
                date === option.value
                  ? 'border-accent/50 bg-accent/12 text-accent-hi'
                  : 'border-line text-muted hover:border-accent/35 hover:text-ink'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Duration (minutes)">
            <TextInput
              type="number"
              min={5}
              max={480}
              step={5}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            />
          </Field>
          <Field label="Category">
            <Select value={category} onChange={(event) => setCategory(event.target.value as TaskCategory)}>
              {TASK_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {CATEGORY_META[item].label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Priority">
          <SegmentedControl
            ariaLabel="Task priority"
            value={priority}
            onChange={setPriority}
            options={PRIORITIES.map((item) => ({ value: item, label: PRIORITY_META[item].label }))}
            className="w-full"
          />
        </Field>

        <Field label="Notes (optional)">
          <TextArea
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={600}
            placeholder="Anything you want to remember when you start."
          />
        </Field>
      </form>
    </Modal>
  )
}
