import { useMemo, useState } from 'react'
import { CalendarCheck2, CheckCircle2, Coffee, Dumbbell, HeartPulse, Info, Moon, Timer } from 'lucide-react'
import { Card, CardHeader, PageHeader } from '@/components/ui/Card'
import { BarChart, ProgressRing } from '@/components/ui/Charts'
import { WorkoutModal } from '@/components/fitness/WorkoutModal'
import { INTENSITY_LABELS, fitnessPlan, workoutById, type WorkoutDay } from '@/data/fitness'
import { fitnessMetrics } from '@/lib/metrics'
import { useApp } from '@/state/AppContext'
import { dateShort } from '@/lib/dates'

interface ActiveDay {
  day: WorkoutDay
  iso: string
  completed: boolean
}

export default function Fitness() {
  const { state } = useApp()
  const [active, setActive] = useState<ActiveDay | null>(null)

  const metrics = useMemo(() => (state ? fitnessMetrics(state, new Date()) : null), [state])
  if (!state || !metrics) return null

  const { weekStart, days } = metrics
  const completedDays = days.filter((day) => day.completed)
  const chartItems = days.map((day) => {
    const workout = workoutById[day.id]
    return { label: day.dayLabel.slice(0, 2), value: day.completed ? day.durationMin : 0 }
  })
  const chartMax = Math.max(30, ...days.map((day) => workoutById[day.id]?.durationMin ?? 0))

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Move"
        title="Fitness"
        description="A sensible weekly routine you can do at home, with or without equipment. Consistency matters more than intensity — rest days are part of the plan."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col items-center sm:flex-row sm:gap-6 lg:flex-col lg:gap-0 xl:flex-row xl:gap-6">
          <ProgressRing
            value={metrics.percent}
            size={148}
            label={`${metrics.percent}%`}
            sublabel="weekly plan"
            tone="#38c793"
            className="shrink-0"
          />
          <div className="mt-5 grid w-full grid-cols-2 gap-3 sm:mt-0 lg:mt-5 xl:mt-0">
            <div className="rounded-xl border border-line-soft bg-base-soft/70 p-3">
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-faint">
                <Dumbbell className="h-3.5 w-3.5 text-success" /> Sessions
              </p>
              <p className="mt-1 text-[16px] font-semibold text-ink">
                {metrics.completedSessions} / {metrics.plannedSessions}
              </p>
              <p className="text-[11.5px] text-faint">goal {metrics.target} this week</p>
            </div>
            <div className="rounded-xl border border-line-soft bg-base-soft/70 p-3">
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-faint">
                <Timer className="h-3.5 w-3.5 text-success" /> Minutes moved
              </p>
              <p className="mt-1 text-[16px] font-semibold text-ink">{metrics.minutes}</p>
              <p className="text-[11.5px] text-faint">logged this week</p>
            </div>
            <div className="rounded-xl border border-line-soft bg-base-soft/70 p-3">
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-faint">
                <Moon className="h-3.5 w-3.5 text-success" /> Rest days
              </p>
              <p className="mt-1 text-[16px] font-semibold text-ink">{metrics.restDays}</p>
              <p className="text-[11.5px] text-faint">built into the plan</p>
            </div>
            <div className="rounded-xl border border-line-soft bg-base-soft/70 p-3">
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-faint">
                <HeartPulse className="h-3.5 w-3.5 text-success" /> This week
              </p>
              <p className="mt-1 text-[16px] font-semibold text-ink">{dateShort(weekStart)}</p>
              <p className="text-[11.5px] text-faint">week starting</p>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Weekly activity"
            subtitle="Minutes logged per day. Empty bars are planned or rest days — nothing to catch up on."
            icon={HeartPulse}
            action={
              <span className="hidden items-center gap-1.5 rounded-full border border-line bg-base-soft px-3 py-1 text-[12px] text-muted sm:inline-flex">
                <Coffee className="h-3.5 w-3.5 text-faint" /> Encouraging, never pressuring
              </span>
            }
          />
          <div className="mt-5">
            <BarChart items={chartItems} max={chartMax} height={150} tone="#38c793" />
          </div>
          {completedDays.length ? (
            <div className="mt-5 border-t border-line-soft pt-4">
              <p className="text-[12px] font-semibold tracking-wide text-faint uppercase">Completed this week</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {completedDays.map((day) => (
                  <li
                    key={day.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-success/35 bg-success/10 px-2.5 py-1.5 text-[12.5px] text-ink"
                  >
                    <CalendarCheck2 className="h-3.5 w-3.5 text-success" />
                    {day.dayLabel} · {workoutById[day.id]?.title ?? day.title}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-5 border-t border-line-soft pt-4 text-[13px] leading-relaxed text-muted">
              No workouts logged this week yet. Open any session below and press “Log workout” after you finish — even a short one counts.
            </p>
          )}
        </Card>
      </div>

      <section aria-labelledby="planner-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="planner-heading" className="text-[17px] font-semibold text-ink">
            Weekly workout planner
          </h2>
          <span className="hidden text-[12.5px] text-faint sm:inline">{fitnessPlan.length} days · starter home routine</span>
        </div>
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-4">
          {days.map((day) => {
            const workout = workoutById[day.id]
            if (!workout) return null
            const stateLabel = day.completed ? 'Completed' : day.rest ? 'Rest day' : 'Planned'
            const borderTone = day.completed
              ? 'border-success/45'
              : day.rest
                ? 'border-line-soft'
                : 'border-line-soft hover:border-accent/35'
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => setActive({ day: workout, iso: day.iso, completed: day.completed })}
                className={`group flex flex-col rounded-card border bg-surface p-4 text-left shadow-card transition ${borderTone}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold tracking-[0.12em] text-faint uppercase">{day.dayLabel}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium ${
                      day.completed
                        ? 'border-success/40 bg-success/10 text-success'
                        : day.rest
                          ? 'border-line bg-base-soft text-faint'
                          : 'border-accent/35 bg-accent/10 text-accent-hi'
                    }`}
                  >
                    {day.completed ? <CheckCircle2 className="h-3 w-3" /> : null}
                    {stateLabel}
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      day.rest ? 'border-line bg-base-soft text-faint' : 'border-success/30 bg-success/10 text-success'
                    }`}
                  >
                    {day.rest ? <Moon className="h-4 w-4" /> : <Dumbbell className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14.5px] leading-snug font-semibold text-ink">{workout.title}</p>
                    <p className="mt-0.5 text-[12px] text-faint">
                      {day.rest ? 'Recovery day' : `${workout.durationMin} min · ${INTENSITY_LABELS[workout.intensity]}`}
                      {!day.rest ? ` · ${workout.exercises.length} exercises` : ''}
                    </p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-[12.5px] leading-snug text-muted">{workout.focus}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-accent-hi opacity-0 transition group-hover:opacity-100">
                  {day.rest ? 'Why rest matters' : 'View exercises'}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <Card>
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-hi text-accent-hi">
            <Info className="h-4 w-4" />
          </span>
          <div className="text-[13px] leading-relaxed text-muted">
            <p className="font-medium text-ink">About this routine</p>
            <p className="mt-1">
              This is a starter home plan with rest days built in, designed for steady, age-appropriate activity. Logging a workout saves it
              to this week in your profile; un-logging removes it. Listen to your body — swapping a hard day for a walk or a rest day is
              always a valid choice.
            </p>
          </div>
        </div>
      </Card>

      <WorkoutModal
        day={active?.day ?? null}
        iso={active?.iso ?? ''}
        weekStart={weekStart}
        completed={active?.completed ?? false}
        onClose={() => setActive(null)}
      />
    </div>
  )
}
