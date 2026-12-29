import { useMemo } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  CalendarCheck2,
  CheckCircle2,
  Dumbbell,
  Info,
  Languages,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { Card, CardHeader, PageHeader, SampleBadge } from '@/components/ui/Card'
import { BarChart, ProgressBar, ProgressRing } from '@/components/ui/Charts'
import {
  achievements,
  completion,
  fitnessMetrics,
  frenchMetrics,
  sortByStart,
  weeklyProductivity,
  type Achievement,
} from '@/lib/metrics'
import { dateShort } from '@/lib/dates'
import { useApp } from '@/state/AppContext'

const ACHIEVEMENT_ICONS: Record<Achievement['icon'], LucideIcon> = {
  spark: Sparkles,
  check: CheckCircle2,
  calendar: CalendarCheck2,
  language: Languages,
  dumbbell: Dumbbell,
  trophy: Trophy,
}

export default function Progress() {
  const { state, todayISO, sampleTasksFor } = useApp()

  const data = useMemo(() => {
    if (!state) return null
    const now = new Date()
    const tasksByDate = (iso: string) =>
      sortByStart([...state.tasks.filter((task) => task.date === iso), ...sampleTasksFor(iso)])
    const todayTasks = tasksByDate(todayISO)
    return {
      today: completion(todayTasks),
      todayTasks,
      weekly: weeklyProductivity(tasksByDate, now),
      french: frenchMetrics(state, now),
      fitness: fitnessMetrics(state, now),
      achievements: achievements(state, now),
    }
  }, [state, todayISO, sampleTasksFor])

  if (!state || !data) return null

  const activeDays = data.weekly.filter((point) => point.total > 0)
  const avgPercent = activeDays.length
    ? Math.round(activeDays.reduce((sum, point) => sum + point.percent, 0) / activeDays.length)
    : 0
  const bestDay = activeDays.length
    ? activeDays.reduce((best, point) => (point.percent > best.percent ? point : best))
    : null
  const hasSample = data.todayTasks.some((task) => task.sample)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reflect"
        title="Progress Centre"
        description="A calm overview of how your days, French practice and workouts are going. Numbers here are information, not a verdict — missed days never reset your progress."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex items-center gap-5">
          <ProgressRing value={data.today.percent} size={124} label={`${data.today.percent}%`} sublabel="today" />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-faint">
              <Target className="h-3.5 w-3.5 text-accent-hi" /> Daily completion
            </p>
            <p className="mt-1.5 text-[18px] font-semibold text-ink">
              {data.today.done} of {data.today.total} done
            </p>
            <p className="mt-1 text-[12.5px] leading-snug text-muted">
              Completed items are counted from today&apos;s plan. Finishing something small still counts.
            </p>
            {hasSample ? (
              <div className="mt-2">
                <SampleBadge label="Includes sample tasks" />
              </div>
            ) : null}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Weekly productivity"
            subtitle="Share of each day's planned items completed, Monday to Sunday."
            icon={<CalendarCheck2 className="h-4 w-4" />}
          />
          <div className="mt-5">
            <BarChart
              data={data.weekly.map((point) => ({
                label: point.label,
                value: point.percent,
                highlight: point.isToday,
                hint: `${point.done}/${point.total} done`,
              }))}
              max={100}
              height={150}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
            <span className="rounded-full border border-line-soft bg-base-soft px-3 py-1 text-muted">
              Average <span className="font-medium text-ink">{avgPercent}%</span>
            </span>
            {bestDay ? (
              <span className="rounded-full border border-line-soft bg-base-soft px-3 py-1 text-muted">
                Strongest day <span className="font-medium text-ink">{dateShort(bestDay.iso)}</span> ({bestDay.percent}%)
              </span>
            ) : null}
            <span className="rounded-full border border-line-soft bg-base-soft px-3 py-1 text-muted">
              {activeDays.length} planned {activeDays.length === 1 ? 'day' : 'days'} this week
            </span>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader
            title="French learning"
            subtitle="Course completion across all five skills."
            icon={<Languages className="h-4 w-4" />}
          />
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing value={data.french.percent} size={96} stroke={10} label={`${data.french.percent}%`} />
            <div className="space-y-1 text-[12.5px] text-muted">
              <p>
                <span className="font-semibold text-ink">{data.french.completedLessons}</span> of{' '}
                {data.french.totalLessons} lessons
              </p>
              <p>
                <span className="font-semibold text-ink">{data.french.xp}</span> XP · {data.french.streak}-day streak
              </p>
              <p>{data.french.minutesThisWeek} min practiced this week</p>
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            {data.french.byCategory.map((category) => (
              <div key={category.id}>
                <div className="mb-1 flex items-center justify-between text-[12px]">
                  <span className="text-muted">{category.label}</span>
                  <span className="text-faint">
                    {category.completed}/{category.total}
                  </span>
                </div>
                <ProgressBar value={category.percent} tone={category.color} height={6} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Workout consistency"
            subtitle="Sessions logged against this week's plan."
            icon={<Dumbbell className="h-4 w-4" />}
          />
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing
              value={data.fitness.percent}
              size={96}
              stroke={10}
              tone="#38c793"
              label={`${data.fitness.percent}%`}
            />
            <div className="space-y-1 text-[12.5px] text-muted">
              <p>
                <span className="font-semibold text-ink">{data.fitness.completedSessions}</span> of{' '}
                {data.fitness.plannedSessions} planned sessions
              </p>
              <p>
                <span className="font-semibold text-ink">{data.fitness.minutes}</span> minutes moved
              </p>
              <p>
                {data.fitness.restDays} rest {data.fitness.restDays === 1 ? 'day' : 'days'} · weekly goal{' '}
                {data.fitness.target} sessions
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            {data.fitness.days.map((day) => (
              <div key={day.id} className="flex items-center justify-between gap-3 text-[12px]">
                <span className="w-9 shrink-0 text-faint">{day.dayLabel.slice(0, 3)}</span>
                <span className={`min-w-0 flex-1 truncate ${day.rest ? 'text-faint' : 'text-muted'}`}>{day.title}</span>
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium ${
                    day.rest
                      ? 'border border-line-soft bg-base-soft text-faint'
                      : day.completed
                        ? 'bg-success/12 text-success'
                        : 'border border-line-soft bg-base-soft text-muted'
                  }`}
                >
                  {day.rest ? 'Rest' : day.completed ? 'Done' : 'Planned'}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-hi text-accent-hi">
              <Info className="h-4 w-4" />
            </span>
            <h3 className="mt-3 text-[15px] font-semibold text-ink">How to read this</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
              Progress here is a mirror, not a scoreboard. Days with lower completion usually mean the plan was too full — adjust the
              next day&apos;s plan instead of trying to catch up on yesterday.
            </p>
            <ul className="mt-3 space-y-1.5 text-[12.5px] leading-relaxed text-muted">
              <li>• French percentages count completed lessons across all five categories.</li>
              <li>• Workout consistency counts logged sessions for the current Monday-first week.</li>
              <li>• Achievements unlock from saved activity only and never expire or reset.</li>
            </ul>
          </div>
          <div className="mt-4 rounded-xl border border-line-soft bg-base-soft/60 px-3 py-2 text-[12px] leading-relaxed text-muted">
            Sample tasks illustrate the layout only — your own tasks, lessons and workouts are counted from saved data.
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Achievements & milestones"
          subtitle="Unlocked as your saved activity grows."
          icon={<Trophy className="h-4 w-4" />}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {data.achievements.map((achievement) => {
            const Icon = ACHIEVEMENT_ICONS[achievement.icon]
            const percent = achievement.target > 0 ? Math.round((achievement.current / achievement.target) * 100) : 0
            return (
              <div
                key={achievement.id}
                className={`flex flex-col rounded-xl border p-3.5 ${
                  achievement.unlocked
                    ? 'border-success/35 bg-success/[0.06]'
                    : 'border-line-soft bg-base-soft/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                      achievement.unlocked
                        ? 'border-success/40 bg-success/12 text-success'
                        : 'border-line bg-surface text-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {achievement.unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium text-success">
                      <CheckCircle2 className="h-3 w-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-faint">
                      {achievement.current}/{achievement.target}
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-[13.5px] font-semibold text-ink">{achievement.title}</p>
                <p className="mt-0.5 flex-1 text-[12px] leading-snug text-muted">{achievement.detail}</p>
                <div className="mt-3">
                  <ProgressBar
                    value={percent}
                    height={4}
                    tone={achievement.unlocked ? '#38c793' : 'var(--color-accent)'}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
