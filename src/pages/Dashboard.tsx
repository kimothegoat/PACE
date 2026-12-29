import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  Dumbbell,
  Languages,
  ListChecks,
  Lock,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react'
import { Card, CardHeader, EmptyState, PageHeader, SampleBadge, SavedBadge } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProgressBar, ProgressRing } from '@/components/ui/Charts'
import { useToast } from '@/components/ui/Toast'
import { TaskFormModal } from '@/components/tasks/TaskFormModal'
import {
  completion,
  fitnessMetrics,
  frenchMetrics,
  nextTask,
  recommendations,
  sortByStart,
  type Recommendation,
  type RecommendationTone,
} from '@/lib/metrics'
import { CATEGORY_META, PRIORITY_META } from '@/lib/labels'
import {
  dateLong,
  formatDuration,
  formatTime,
  formatTimeRange,
  greeting,
  timeToMinutes,
} from '@/lib/dates'
import { useApp } from '@/state/AppContext'
import type { Task } from '@/lib/types'

const REC_TONE: Record<RecommendationTone, string> = {
  focus: '#3988F7',
  french: '#8f86f5',
  fitness: '#38c793',
  balance: '#f2b34b',
}

const PRIORITY_RANK: Record<Task['priority'], number> = { high: 0, medium: 1, low: 2 }

type TimelineItem =
  | { key: string; start: string; task: Task; commitment?: undefined }
  | { key: string; start: string; commitment: { id: string; title: string; end: string; sample?: boolean }; task?: undefined }

export default function Dashboard() {
  const { state, todayISO, sampleTasksFor, commitmentsFor, toggleTask } = useApp()
  const { push } = useToast()
  const [quickOpen, setQuickOpen] = useState(false)
  const quickDefaults = useMemo(() => ({ date: todayISO }), [todayISO])

  if (!state) return null

  const now = new Date()
  const todayTasks = sortByStart([...state.tasks.filter((task) => task.date === todayISO), ...sampleTasksFor(todayISO)])
  const commitments = commitmentsFor(todayISO).filter((commitment) => !commitment.sample || state.settings.showSampleData)
  const stats = completion(todayTasks)
  const next = nextTask(todayTasks, now)
  const french = frenchMetrics(state, now)
  const fitness = fitnessMetrics(state, now)
  const recs = recommendations(todayTasks, state, now)
  const priorities = todayTasks
    .filter((task) => !task.completed)
    .sort(
      (a, b) =>
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        timeToMinutes(a.start) - timeToMinutes(b.start),
    )
    .slice(0, 3)

  const timelineItems: TimelineItem[] = [
    ...todayTasks.map((task) => ({ key: `task-${task.id}`, start: task.start, task })),
    ...commitments.map((commitment) => ({
      key: `commitment-${commitment.id}`,
      start: commitment.start,
      commitment: { id: commitment.id, title: commitment.title, end: commitment.end, sample: commitment.sample },
    })),
  ]
  const timeline = timelineItems.sort(
    (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start) || (a.task ? -1 : 1),
  )

  const firstName = state.profile.name.trim().split(/\s+/)[0] || ''
  const hello = greeting(now)
  const hasSample = todayTasks.some((task) => task.sample) || commitments.some((commitment) => commitment.sample)

  function handleCheck(task: Task) {
    if (task.sample) {
      push('Sample tasks are examples only — add your own task to track progress.', 'info')
      return
    }
    void toggleTask(task)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={dateLong(now)}
        title={firstName ? `${hello}, ${firstName}` : hello}
        description="Take control of your day — here is what is ahead, where you left off, and what PACE suggests next."
      >
        <Button variant="primary" icon={Plus} onClick={() => setQuickOpen(true)}>
          Quick add task
        </Button>
        <Link
          to="/planner"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink transition hover:border-accent/45 hover:bg-surface-hi"
        >
          Open AI Planner
        </Link>
      </PageHeader>

      {hasSample ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line-soft bg-surface/70 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted">
          <SampleBadge label="Sample schedule" />
          <span>
            Example tasks and commitments are shown so you can see the layout. Anything you add is saved to your profile as real data —
            turn samples off any time from Settings at the bottom of the sidebar.
          </span>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex items-center gap-5">
          <ProgressRing value={stats.percent} size={124} label={`${stats.percent}%`} sublabel="of today" />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-faint">
              <Target className="h-3.5 w-3.5 text-accent-hi" /> Daily completion
            </p>
            <p className="mt-1.5 text-[17px] font-semibold text-ink">
              {stats.done} of {stats.total} done
            </p>
            <p className="mt-1 text-[12.5px] leading-snug text-muted">
              {stats.total === 0
                ? 'Add your first task to start shaping today.'
                : stats.done === stats.total
                  ? 'Everything planned is finished. Enjoy the rest of your day.'
                  : `${stats.total - stats.done} ${stats.total - stats.done === 1 ? 'item' : 'items'} left on today's plan.`}
            </p>
          </div>
        </Card>

        <Card>
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-faint">
            <Clock3 className="h-3.5 w-3.5 text-accent-hi" /> Next up
          </p>
          {next ? (
            <div className="mt-2">
              <p className="text-[16px] leading-snug font-semibold text-ink">{next.task.title}</p>
              <p className="mt-1 text-[12.5px] text-muted">
                {formatTimeRange(next.task.start, next.task.durationMin)} · {CATEGORY_META[next.task.category].label}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-medium ${
                    next.status === 'in-progress'
                      ? 'border border-success/40 bg-success/10 text-success'
                      : 'border border-accent/35 bg-accent/10 text-accent-hi'
                  }`}
                >
                  {next.status === 'in-progress'
                    ? 'In progress now'
                    : next.minutesUntil > 0
                      ? `Starts in ${formatDuration(next.minutesUntil)}`
                      : 'Ready when you are'}
                </span>
                {next.task.sample ? <SampleBadge /> : <SavedBadge />}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Nothing open is left for today. Add a task or open the planner to shape tomorrow.
            </p>
          )}
        </Card>

        <Card>
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-faint">
            <ListChecks className="h-3.5 w-3.5 text-accent-hi" /> Today&apos;s priorities
          </p>
          {priorities.length ? (
            <ul className="mt-2.5 space-y-2">
              {priorities.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-2.5 rounded-lg border border-line-soft bg-base-soft/60 px-2.5 py-2"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: PRIORITY_META[task.priority].color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">{task.title}</p>
                    <p className="text-[11px] text-faint">
                      {formatTime(task.start)} · {formatDuration(task.durationMin)} ·{' '}
                      {PRIORITY_META[task.priority].label}
                    </p>
                  </div>
                  {task.sample ? <SampleBadge /> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              No open priorities are left today. Add a high-priority task to see it pinned here.
            </p>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Today's schedule"
            subtitle="Tasks and fixed commitments in chronological order."
            icon={<CalendarDays className="h-4 w-4" />}
            action={
              <Link to="/planner" className="text-[12.5px] font-medium text-accent-hi hover:underline">
                Open planner
              </Link>
            }
          />
          {timeline.length ? (
            <ol className="mt-5">
              {timeline.map((item, index) => (
                <li key={item.key} className="relative flex gap-3 pb-4 last:pb-0">
                  <div className="w-10 shrink-0 pt-2.5 text-right text-[12px] font-medium text-faint">
                    {formatTime(item.start)}
                  </div>
                  <div className="relative flex w-5 shrink-0 justify-center">
                    {index < timeline.length - 1 ? (
                      <span className="absolute top-5 bottom-[-16px] w-px bg-line" aria-hidden="true" />
                    ) : null}
                    <span
                      className={`relative z-10 mt-3 h-2.5 w-2.5 rounded-full ring-4 ring-surface ${
                        item.commitment
                          ? 'bg-faint'
                          : item.task.completed
                            ? 'bg-success'
                            : item.task.sample
                              ? 'bg-warn'
                              : 'bg-accent'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    {item.task ? (
                      (() => {
                        const task = item.task
                        const category = CATEGORY_META[task.category]
                        return (
                          <div
                            className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                              task.completed ? 'border-line-soft bg-base-soft/40' : 'border-line-soft bg-base-soft/80'
                            }`}
                          >
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={task.completed}
                              aria-label={task.completed ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                              onClick={() => handleCheck(task)}
                              className="mt-0.5 shrink-0 rounded-full"
                            >
                              {task.completed ? (
                                <CheckCircle2 className="h-5 w-5 text-success" />
                              ) : (
                                <Circle className="h-5 w-5 text-faint transition-colors hover:text-accent-hi" />
                              )}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p
                                  className={`text-[14px] font-medium ${
                                    task.completed ? 'text-faint line-through' : 'text-ink'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <span
                                  className="rounded-md px-1.5 py-0.5 text-[10.5px] font-medium"
                                  style={{ backgroundColor: `${category.color}1a`, color: category.color }}
                                >
                                  {category.label}
                                </span>
                                {task.sample ? <SampleBadge /> : null}
                              </div>
                              <p className="mt-1 flex flex-wrap items-center gap-x-2.5 text-[11.5px] text-faint">
                                <span className="font-medium text-muted">
                                  {formatTimeRange(task.start, task.durationMin)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: PRIORITY_META[task.priority].color }}
                                  />
                                  {PRIORITY_META[task.priority].label} priority
                                </span>
                                {task.category === 'relax' ? <span>Relaxation</span> : null}
                              </p>
                            </div>
                          </div>
                        )
                      })()
                    ) : item.commitment ? (
                      <div className="rounded-xl border border-dashed border-line bg-base-soft/40 p-3">
                        <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-medium text-ink">
                          <Lock className="h-3.5 w-3.5 text-faint" />
                          {item.commitment.title}
                          {item.commitment.sample ? <SampleBadge /> : null}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-faint">
                          Fixed commitment · until {formatTime(item.commitment.end)}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={<CalendarDays className="h-5 w-5" />}
                title="Your day is clear"
                description="Add a task to start building today's timeline. Fixed commitments from the planner will appear here as well."
                action={
                  <Button variant="soft" size="sm" icon={Plus} onClick={() => setQuickOpen(true)}>
                    Quick add task
                  </Button>
                }
              />
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[12px] font-medium text-faint">
                <Languages className="h-3.5 w-3.5 text-accent-hi" /> French progress
              </p>
              <Link to="/french" className="text-[12px] font-medium text-accent-hi hover:underline">
                Open
              </Link>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <ProgressRing value={french.percent} size={72} stroke={8} label={`${french.percent}%`} />
              <div className="min-w-0 space-y-0.5 text-[12.5px] text-muted">
                <p>
                  <span className="font-semibold text-ink">{french.completedLessons}</span> of {french.totalLessons} lessons
                </p>
                <p>
                  {french.streak}-day streak · {french.minutesToday} min today
                </p>
                <p className="truncate">
                  Next: {french.nextLessons[0]?.title ?? 'all lessons complete'}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[12px] font-medium text-faint">
                <Dumbbell className="h-3.5 w-3.5 text-success" /> Weekly fitness
              </p>
              <Link to="/fitness" className="text-[12px] font-medium text-accent-hi hover:underline">
                Open
              </Link>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <ProgressRing value={fitness.percent} size={72} stroke={8} tone="#38c793" label={`${fitness.percent}%`} />
              <div className="min-w-0 space-y-0.5 text-[12.5px] text-muted">
                <p>
                  <span className="font-semibold text-ink">{fitness.completedSessions}</span> of {fitness.plannedSessions}{' '}
                  sessions
                </p>
                <p>
                  {fitness.minutes} min moved · {fitness.restDays} rest {fitness.restDays === 1 ? 'day' : 'days'}
                </p>
                <p>Goal: {fitness.target} sessions this week</p>
              </div>
            </div>
            <div className="mt-3">
              <ProgressBar
                value={fitness.target > 0 ? Math.min(100, (fitness.completedSessions / Math.max(1, fitness.target)) * 100) : 0}
                height={5}
                tone="#38c793"
              />
            </div>
          </Card>

          <Card>
            <CardHeader
              title="AI recommendations"
              subtitle="Local rule-based suggestions for now — AI planning connects later."
              icon={<Sparkles className="h-4 w-4" />}
            />
            <ul className="mt-3 space-y-2">
              {(recs as Recommendation[]).map((rec) => {
                const color = REC_TONE[rec.tone]
                const body = (
                  <div
                    className="rounded-xl border border-line-soft bg-base-soft/60 p-3 transition hover:border-line"
                    style={{ borderLeft: `2px solid ${color}` }}
                  >
                    <p className="text-[13px] leading-snug font-medium text-ink">{rec.title}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-muted">{rec.detail}</p>
                  </div>
                )
                return (
                  <li key={rec.id}>
                    {rec.to ? (
                      <Link to={rec.to} className="block">
                        {body}
                      </Link>
                    ) : (
                      body
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
        </div>
      </div>

      <TaskFormModal open={quickOpen} onClose={() => setQuickOpen(false)} editing={null} defaults={quickDefaults} />
    </div>
  )
}
