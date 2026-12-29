import { useMemo, useState } from 'react'
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ListPlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react'
import { Card, CardHeader, EmptyState, PageHeader, SampleBadge, SavedBadge } from '@/components/ui/Card'
import { Button, IconButton } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Charts'
import { SegmentedControl, TextArea } from '@/components/ui/Form'
import { useToast } from '@/components/ui/Toast'
import { TaskFormModal } from '@/components/tasks/TaskFormModal'
import { CommitmentFormModal } from '@/components/tasks/CommitmentFormModal'
import { parseTaskInput } from '@/lib/nlp'
import { CATEGORY_META, PRIORITY_META } from '@/lib/labels'
import { completion, sortByStart } from '@/lib/metrics'
import {
  WEEK_ORDER,
  addDays,
  dateLong,
  formatDuration,
  formatTime,
  fromISO,
  relativeDayLabel,
  weekdayShort,
  weekDates,
} from '@/lib/dates'
import { useApp, type AutoScheduleResult } from '@/state/AppContext'
import type { Commitment, Task, TaskDraft } from '@/lib/types'

const KIND_LABELS: Record<string, string> = { school: 'School', work: 'Work', personal: 'Personal', other: 'Other' }

const EXAMPLES = [
  'Study maths tomorrow at 17:00 for 45 minutes',
  'French practice 20 minutes at 19:30',
  'Home workout on Saturday 10:00 for 30 minutes',
  'Read chapter 3 at 14:00 for 40 minutes',
]

type TaskModalState = { open: boolean; editing: Task | null; defaults?: Partial<TaskDraft> & { date?: string } }
type CommitmentModalState = { open: boolean; editing: Commitment | null }

export default function Planner() {
  const {
    state,
    todayISO,
    saveTask,
    deleteTask,
    toggleTask,
    autoSchedule,
    deleteCommitment,
    sampleTasksFor,
    commitmentsFor,
  } = useApp()
  const { push } = useToast()

  const [view, setView] = useState<'day' | 'week'>('day')
  const [selectedDate, setSelectedDate] = useState(todayISO)
  const [quickText, setQuickText] = useState('')
  const [autoBusy, setAutoBusy] = useState(false)
  const [autoResult, setAutoResult] = useState<AutoScheduleResult | null>(null)
  const [taskModal, setTaskModal] = useState<TaskModalState>({ open: false, editing: null })
  const [commitmentModal, setCommitmentModal] = useState<CommitmentModalState>({ open: false, editing: null })

  const parsed = useMemo(() => (quickText.trim().length > 2 ? parseTaskInput(quickText, new Date()) : null), [quickText])

  if (!state) return null

  const tasksByDate = (iso: string) =>
    sortByStart([...state.tasks.filter((task) => task.date === iso), ...sampleTasksFor(iso)])

  const selectDate = (iso: string) => {
    setSelectedDate(iso)
    setAutoResult(null)
  }

  const dayTasks = tasksByDate(selectedDate)
  const dayStats = completion(dayTasks)
  const commitments = commitmentsFor(selectedDate)
  const week = weekDates(fromISO(selectedDate))

  async function handleQuickAdd() {
    if (!parsed) return
    const ok = await saveTask(parsed.draft)
    if (ok) {
      push(`Added “${parsed.draft.title}” to ${relativeDayLabel(parsed.draft.date, todayISO)}.`, 'success')
      setQuickText('')
    }
  }

  async function handleAutoSchedule() {
    setAutoBusy(true)
    setView('day')
    const result = await autoSchedule(selectedDate)
    setAutoBusy(false)
    if (result) {
      setAutoResult(result)
      push(
        result.placed.length
          ? `Draft placed ${result.placed.length} ${result.placed.length === 1 ? 'task' : 'tasks'} around your commitments.`
          : 'No open tasks could be placed — see the draft panel for reasons.',
        result.placed.length ? 'success' : 'info',
      )
    }
  }

  function handleTaskCheck(task: Task) {
    if (task.sample) {
      push('Sample tasks are examples only — add your own task to track progress.', 'info')
      return
    }
    void toggleTask(task)
  }

  function handleTaskDelete(task: Task) {
    if (task.sample) {
      push('Sample tasks cannot be removed — they are not stored in your profile.', 'info')
      return
    }
    void deleteTask(task.id)
    push('Task removed from your plan.', 'success')
  }

  function handleCommitmentDelete(commitment: Commitment) {
    if (commitment.sample) {
      push('Sample commitments are examples only — add your own to change the plan.', 'info')
      return
    }
    void deleteCommitment(commitment.id)
    push('Commitment removed.', 'success')
  }

  const renderTask = (task: Task) => {
    const done = task.completed
    const category = CATEGORY_META[task.category]
    const priority = PRIORITY_META[task.priority]
    return (
      <div
        key={task.id}
        className={`flex items-start gap-3 rounded-xl border p-3 transition ${
          done ? 'border-line-soft bg-base-soft/40' : 'border-line-soft bg-base-soft/80 hover:border-line'
        }`}
      >
        <button
          type="button"
          onClick={() => handleTaskCheck(task)}
          aria-label={done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
          aria-checked={done}
          role="checkbox"
          className="mt-0.5 shrink-0 rounded-full transition-colors"
        >
          {done ? (
            <CheckCircle2 className="h-5 w-5 text-success" />
          ) : (
            <Circle className="h-5 w-5 text-faint transition-colors hover:text-accent-hi" />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={`text-[14px] font-medium ${done ? 'text-faint line-through' : 'text-ink'}`}>{task.title}</p>
            <span
              className="rounded-md px-1.5 py-0.5 text-[10.5px] font-medium"
              style={{ backgroundColor: `${category.color}1a`, color: category.color }}
            >
              {category.label}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-faint">
            <span className="font-medium text-muted">{formatTime(task.start)}</span>
            <span>{formatDuration(task.durationMin)}</span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: priority.color }} />
              {priority.label} priority
            </span>
            {task.sample ? <SampleBadge /> : <SavedBadge />}
          </div>
        </div>
        {task.sample ? null : (
          <div className="flex shrink-0 items-center gap-0.5">
            <IconButton
              icon={Pencil}
              label={`Edit ${task.title}`}
              size="sm"
              onClick={() => setTaskModal({ open: true, editing: task })}
            />
            <IconButton icon={Trash2} label={`Delete ${task.title}`} size="sm" onClick={() => handleTaskDelete(task)} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Plan"
        title="AI Planner"
        description="Describe tasks in plain language, see your day or week at a glance, and build a draft schedule around school, work and other fixed commitments."
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={Plus} onClick={() => setTaskModal({ open: true, editing: null, defaults: { date: selectedDate } })}>
            Add task
          </Button>
          <Button variant="primary" icon={Sparkles} onClick={() => void handleAutoSchedule()} disabled={autoBusy}>
            {autoBusy ? 'Preparing draft…' : 'Auto-schedule this day'}
          </Button>
        </div>
      </PageHeader>

      <Card>
        <CardHeader
          title="Describe it in plain language"
          subtitle="Times, durations, weekdays and categories are read locally on your device — then saved as an ordinary task."
          icon={<ListPlus className="h-4 w-4" />}
        />
        <div className="mt-4 space-y-3">
          <TextArea
            rows={3}
            value={quickText}
            onChange={(event) => setQuickText(event.target.value)}
            placeholder="e.g. Study maths tomorrow at 17:00 for 45 minutes"
            aria-label="Describe a task in plain language"
          />
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setQuickText(example)}
                className="rounded-full border border-line bg-base-soft px-3 py-1 text-[12px] text-muted transition hover:border-accent/40 hover:text-ink"
              >
                {example}
              </button>
            ))}
          </div>
          {parsed ? (
            <div className="rounded-xl border border-accent/25 bg-accent/[0.07] p-3.5">
              <p className="text-[11.5px] font-semibold tracking-wide text-accent-hi uppercase">Understood</p>
              <p className="mt-1 text-[14.5px] font-medium text-ink">{parsed.draft.title}</p>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {relativeDayLabel(parsed.draft.date, todayISO)} · {formatTime(parsed.draft.start)} ·{' '}
                {formatDuration(parsed.draft.durationMin)} · {CATEGORY_META[parsed.draft.category].label} ·{' '}
                {PRIORITY_META[parsed.draft.priority].label} priority
              </p>
              {parsed.matched.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsed.matched.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-line-soft bg-surface px-2 py-0.5 text-[11px] text-muted"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11.5px] leading-relaxed text-faint">
              No AI model is involved in this step — the parser is deterministic and nothing leaves your browser.
            </p>
            <Button variant="primary" icon={Plus} disabled={!parsed} onClick={() => void handleQuickAdd()}>
              Add to plan
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl
              ariaLabel="Schedule view"
              value={view}
              onChange={(next) => setView(next)}
              options={[
                { value: 'day', label: 'Day' },
                { value: 'week', label: 'Week' },
              ]}
            />
            <div className="flex items-center gap-1.5">
              <IconButton
                icon={ChevronLeft}
                label="Previous day"
                variant="secondary"
                size="sm"
                onClick={() => selectDate(
                  view === 'week'
                    ? [...week].reverse().concat(week)[0]
                    : (() => {
                        const d = addDays(fromISO(selectedDate), -1)
                        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                      })(),
                )}
              />
              <Button variant="ghost" size="sm" onClick={() => selectDate(todayISO)}>
                Today
              </Button>
              <IconButton
                icon={ChevronRight}
                label="Next day"
                variant="secondary"
                size="sm"
                onClick={() => selectDate(
                  (() => {
                    const d = addDays(fromISO(selectedDate), 1)
                    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                  })(),
                )}
              />
            </div>
          </div>

          {view === 'day' ? (
            <div className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[16.5px] font-semibold text-ink">{relativeDayLabel(selectedDate, todayISO)}</h3>
                <span className="text-[12.5px] text-faint">{dateLong(fromISO(selectedDate))}</span>
              </div>

              {dayTasks.length ? (
                <>
                  <div className="mt-3 flex items-center gap-3">
                    <ProgressBar value={dayStats.percent} height={6} className="flex-1" />
                    <span className="text-[12px] font-medium text-muted">
                      {dayStats.done}/{dayStats.total} done · {dayStats.percent}%
                    </span>
                  </div>
                  <div className="mt-4 space-y-2">{dayTasks.map(renderTask)}</div>
                </>
              ) : (
                <div className="mt-4">
                  <EmptyState
                    icon={<CalendarDays className="h-5 w-5" />}
                    title="Nothing planned yet"
                    description="Use the plain-language box above to add a task, or add one by hand. Fixed commitments already shape the free time around this day."
                    action={
                      <Button
                        variant="soft"
                        size="sm"
                        icon={Plus}
                        onClick={() => setTaskModal({ open: true, editing: null, defaults: { date: selectedDate } })}
                      >
                        Add task for this day
                      </Button>
                    }
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[16.5px] font-semibold text-ink">Week of {dateLong(fromISO(week[0]))}</h3>
                <span className="text-[12.5px] text-faint">Tap a day to open it</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
                {week.map((iso) => {
                  const tasks = tasksByDate(iso)
                  const stats = completion(tasks)
                  const date = fromISO(iso)
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => {
                        selectDate(iso)
                        setView('day')
                      }}
                      className={`flex flex-col rounded-xl border p-3 text-left transition ${
                        iso === selectedDate
                          ? 'border-accent/50 bg-accent/[0.06]'
                          : 'border-line-soft bg-base-soft/60 hover:border-line'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold tracking-wide text-faint uppercase">
                          {weekdayShort(iso)} {date.getDate()}
                        </span>
                        {iso === todayISO ? (
                          <span className="rounded-md bg-accent/15 px-1.5 py-0.5 text-[10.5px] font-medium text-accent-hi">
                            Today
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={stats.percent} height={4} />
                      </div>
                      {tasks.length ? (
                        <ul className="mt-2 space-y-1">
                          {tasks.slice(0, 3).map((task) => (
                            <li key={task.id} className="flex gap-1.5 text-[12px] text-muted">
                              <span className="shrink-0 text-faint">{formatTime(task.start)}</span>
                              <span className={`truncate ${task.completed ? 'text-faint line-through' : 'text-muted'}`}>
                                {task.title}
                              </span>
                            </li>
                          ))}
                          {tasks.length > 3 ? (
                            <li className="text-[11px] text-faint">+{tasks.length - 3} more</li>
                          ) : null}
                        </ul>
                      ) : (
                        <p className="mt-2 text-[12px] text-faint">Free day</p>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Fixed commitments"
              subtitle={`Recurring blocks on ${relativeDayLabel(selectedDate, todayISO)} — scheduling works around these.`}
              icon={<CalendarClock className="h-4 w-4" />}
              action={
                <Button
                  size="sm"
                  variant="soft"
                  icon={Plus}
                  onClick={() => setCommitmentModal({ open: true, editing: null })}
                >
                  Add
                </Button>
              }
            />
            {commitments.length ? (
              <ul className="mt-4 space-y-2">
                {commitments.map((commitment) => (
                  <li key={commitment.id} className="rounded-xl border border-line-soft bg-base-soft/70 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-medium text-ink">
                          {commitment.title}
                          {commitment.sample ? <SampleBadge /> : <SavedBadge />}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-faint">
                          {formatTime(commitment.start)} – {formatTime(commitment.end)} ·{' '}
                          {KIND_LABELS[commitment.kind] ?? commitment.kind}
                        </p>
                        <p className="mt-0.5 text-[11px] text-faint">
                          {commitment.days
                            .slice()
                            .sort((a, b) => a - b)
                            .map((day) => WEEK_ORDER.find((item) => item.jsDay === day)?.short ?? '')
                            .filter(Boolean)
                            .join(' ')}
                        </p>
                      </div>
                      {commitment.sample ? (
                        <span className="pt-0.5 text-[11px] text-faint">Example</span>
                      ) : (
                        <div className="flex shrink-0 items-center gap-0.5">
                          <IconButton
                            icon={Pencil}
                            label={`Edit ${commitment.title}`}
                            size="sm"
                            onClick={() => setCommitmentModal({ open: true, editing: commitment })}
                          />
                          <IconButton
                            icon={Trash2}
                            label={`Delete ${commitment.title}`}
                            size="sm"
                            onClick={() => handleCommitmentDelete(commitment)}
                          />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-line bg-base-soft/50 px-4 py-5 text-center text-[12.5px] leading-relaxed text-muted">
                No commitments on this day. Add school, work or other recurring blocks so the draft schedule keeps them clear.
              </p>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Draft schedule"
              subtitle="Where future AI-generated schedules will appear."
              icon={<Wand2 className="h-4 w-4" />}
            />
            <p className="mt-3 text-[12px] leading-relaxed text-faint">
              Today this panel builds a transparent rule-based draft: open tasks are ordered by priority and placed into the earliest
              free gaps around your commitments. AI scheduling is not connected yet.
            </p>
            <Button
              className="mt-3 w-full"
              variant="primary"
              icon={Sparkles}
              disabled={autoBusy}
              onClick={() => void handleAutoSchedule()}
            >
              {autoBusy ? 'Preparing draft…' : `Build draft for ${relativeDayLabel(selectedDate, todayISO)}`}
            </Button>
            {autoResult ? (
              <div className="mt-4 space-y-2 rounded-xl border border-line-soft bg-base-soft/60 p-3">
                <p className="text-[12px] font-medium text-muted">
                  {autoResult.placed.length} placed · {autoResult.unscheduled.length} unscheduled
                </p>
                {autoResult.placed.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 text-[12.5px]">
                    <span className="truncate text-ink">{item.title}</span>
                    <span className="shrink-0 text-faint">
                      {formatTime(item.start)} · {item.durationMin}m
                    </span>
                  </div>
                ))}
                {autoResult.unscheduled.map((item) => (
                  <div key={item.id} className="text-[12px] leading-snug text-faint">
                    <span className="text-muted">{item.title}</span> — {item.reason}
                  </div>
                ))}
                {autoResult.placed.length ? (
                  <p className="pt-1 text-[11px] text-faint">Applied to the day view — edit or reorder anything by hand.</p>
                ) : null}
              </div>
            ) : null}
          </Card>
        </div>
      </div>

      <TaskFormModal
        open={taskModal.open}
        onClose={() => setTaskModal({ open: false, editing: null })}
        editing={taskModal.editing}
        defaults={taskModal.defaults}
      />
      <CommitmentFormModal
        open={commitmentModal.open}
        onClose={() => setCommitmentModal({ open: false, editing: null })}
        editing={commitmentModal.editing}
      />
    </div>
  )
}
