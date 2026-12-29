import { useEffect, useState } from 'react'
import { CalendarCheck2, CheckCircle2, Coffee, Moon, Undo2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { INTENSITY_LABELS, type WorkoutDay } from '@/data/fitness'
import { useApp } from '@/state/AppContext'
import { useToast } from '@/components/ui/Toast'
import { dateShort } from '@/lib/dates'

interface WorkoutModalProps {
  day: WorkoutDay | null
  /** ISO date in the current week the session belongs to. */
  iso: string
  weekStart: string
  completed: boolean
  onClose: () => void
}

export function WorkoutModal({ day, iso, weekStart, completed, onClose }: WorkoutModalProps) {
  const { setWorkout } = useApp()
  const { push } = useToast()
  const [checked, setChecked] = useState<number[]>([])
  const [saving, setSaving] = useState(false)

  const dayId = day?.id
  useEffect(() => {
    setChecked([])
  }, [dayId])

  if (!day) return null

  function toggle(index: number) {
    setChecked((current) => (current.includes(index) ? current.filter((item) => item !== index) : [...current, index]))
  }

  async function handleToggleLog() {
    setSaving(true)
    await setWorkout({ workoutId: day!.id, weekStart, completed: !completed, minutes: day!.durationMin })
    setSaving(false)
    push(
      completed
        ? `Workout removed from your log for ${dateShort(iso)}.`
        : 'Workout logged — nice work showing up today.',
      completed ? 'info' : 'success',
    )
    onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={day.rest ? 'Rest day' : day.title}
      description={`${day.dayLabel} · ${dateShort(iso)} · ${day.rest ? 'Recovery' : `${day.durationMin} min · ${INTENSITY_LABELS[day.intensity]}`}`}
      footer={
        day.rest ? (
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button
              variant={completed ? 'secondary' : 'primary'}
              icon={completed ? Undo2 : CheckCircle2}
              onClick={() => void handleToggleLog()}
              disabled={saving}
            >
              {saving ? 'Saving…' : completed ? 'Remove from log' : 'Log workout'}
            </Button>
          </>
        )
      }
    >
      {day.rest ? (
        <div className="rounded-xl border border-line-soft bg-base-soft/60 p-5 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent-hi">
            <Moon className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[15px] font-semibold text-ink">Take the pressure off today</p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">{day.note}</p>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-faint">
            <Coffee className="h-3.5 w-3.5" /> Rest days are part of the plan, not a break from it.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="rounded-xl border border-line-soft bg-base-soft/60 px-4 py-3 text-[13px] leading-relaxed text-muted">{day.note}</p>
          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold tracking-wide text-muted uppercase">Exercises</h3>
              {completed ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-success">
                  <CalendarCheck2 className="h-3.5 w-3.5" /> Logged this week
                </span>
              ) : null}
            </div>
            <ul className="mt-2.5 space-y-2">
              {day.exercises.map((exercise, index) => {
                const done = checked.includes(index)
                return (
                  <li key={`${exercise.name}-${index}`}>
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggle(index)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        done ? 'border-success/40 bg-success/[0.07]' : 'border-line-soft bg-base-soft/60 hover:border-accent/35'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-transparent transition ${
                          done ? 'border-success bg-success text-base' : 'border-line'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className={`text-[14px] font-medium ${done ? 'text-muted line-through' : 'text-ink'}`}>{exercise.name}</span>
                          <span className="text-[12px] font-medium text-accent-hi">
                            {exercise.sets} × {exercise.reps}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-faint">{exercise.detail}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 text-[12px] leading-snug text-faint">
              Ticking exercises is a personal guide for this session — only “Log workout” is saved to your weekly progress.
            </p>
          </section>
        </div>
      )}
    </Modal>
  )
}
