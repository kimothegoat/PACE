import { useMemo, useState } from 'react'
import {
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  Headphones,
  Layers,
  Mic,
  PenLine,
  Play,
  Sparkles,
  Star,
  Timer,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Card, CardHeader, EmptyState, PageHeader } from '@/components/ui/Card'
import { ProgressBar, ProgressRing } from '@/components/ui/Charts'
import { Button } from '@/components/ui/Button'
import { LessonModal } from '@/components/french/LessonModal'
import { frenchCategories, type FrenchCategory, type FrenchLesson } from '@/data/french'
import { frenchMetrics } from '@/lib/metrics'
import { useApp } from '@/state/AppContext'
import { dateShort } from '@/lib/dates'

const ICONS: Record<FrenchCategory['icon'], LucideIcon> = {
  mic: Mic,
  book: BookOpen,
  layers: Layers,
  pen: PenLine,
  headphones: Headphones,
}

const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(frenchCategories.map((item) => [item.id, item.label]))

const ALL_LESSONS: Record<string, FrenchLesson> = Object.fromEntries(
  frenchCategories.flatMap((category) => category.lessons.map((lesson) => [lesson.id, lesson])),
)

interface ActiveLesson {
  lesson: FrenchLesson
  color: string
  label: string
}

export default function French() {
  const { state } = useApp()
  const [active, setActive] = useState<ActiveLesson | null>(null)

  const metrics = useMemo(() => (state ? frenchMetrics(state, new Date()) : null), [state])
  if (!state || !metrics) return null

  const completedMap = state.french.completedLessons
  const completedList = Object.entries(completedMap)
    .map(([lessonId, entry]) => ({ entry, lesson: ALL_LESSONS[lessonId] }))
    .filter((item): item is { entry: typeof item.entry; lesson: FrenchLesson } => Boolean(item.lesson))
    .sort((a, b) => (a.entry.completedAt < b.entry.completedAt ? 1 : -1))

  const practiceLog = [...state.french.practiceLog].reverse().slice(0, 6)
  const statCards = [
    { icon: CheckCircle2, label: 'Lessons completed', value: `${metrics.completedLessons}`, hint: `of ${metrics.totalLessons}` },
    { icon: Star, label: 'Experience', value: `${metrics.xp} XP`, hint: 'earned from lessons' },
    { icon: Flame, label: 'Practice streak', value: `${metrics.streak} ${metrics.streak === 1 ? 'day' : 'days'}`, hint: 'keep it gentle' },
    { icon: Timer, label: 'Minutes today', value: `${metrics.minutesToday}`, hint: `${metrics.minutesThisWeek} min this week` },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Learn"
        title="French Academy"
        description="Five skills, short lessons and a daily practice suggestion. Say the phrases out loud — that is where the progress really happens."
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] font-medium text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Target {state.french.targetMinutesPerDay} min / day
        </span>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col items-center sm:flex-row sm:gap-6 lg:flex-col lg:gap-0 xl:flex-row xl:gap-6">
          <ProgressRing
            value={metrics.percent}
            size={148}
            label={`${metrics.percent}%`}
            sublabel="course complete"
            className="shrink-0"
          />
          <div className="mt-5 grid w-full grid-cols-2 gap-3 sm:mt-0 lg:mt-5 xl:mt-0">
            {statCards.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="rounded-xl border border-line-soft bg-base-soft/70 p-3">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-faint">
                    <Icon className="h-3.5 w-3.5 text-accent-hi" /> {stat.label}
                  </p>
                  <p className="mt-1 text-[16px] font-semibold text-ink">{stat.value}</p>
                  <p className="text-[11.5px] text-faint">{stat.hint}</p>
                </div>
              )
            })}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Today's practice"
            subtitle="A short recommended routine based on what you have not finished yet."
            icon={<Sparkles className="h-4 w-4" />}
          />
          {metrics.nextLessons.length ? (
            <div className="mt-4 space-y-2">
              {metrics.nextLessons.slice(0, 4).map((item) => {
                const lesson = ALL_LESSONS[item.id]
                if (!lesson) return null
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-line-soft bg-base-soft/60 p-3"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${item.color}1f`, color: item.color }}
                    >
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-ink">{item.title}</p>
                      <p className="text-[12px] text-faint">
                        {item.categoryLabel} · {lesson.level} · {item.minutes} min · +{item.xp} XP
                      </p>
                    </div>
                    <Button
                      variant="soft"
                      size="sm"
                      icon={Play}
                      onClick={() => setActive({ lesson, color: item.color, label: item.categoryLabel })}
                    >
                      Start
                    </Button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="Every lesson is complete"
                description="Wonderful work. Replay a lesson below whenever you want to keep the phrases sharp — replays still add practice minutes."
              />
            </div>
          )}
        </Card>
      </div>

      <section aria-labelledby="skills-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="skills-heading" className="text-[17px] font-semibold text-ink">
            Five skills
          </h2>
          <span className="hidden text-[12.5px] text-faint sm:inline">Speaking · Vocabulary · Grammar · Writing · Listening</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {frenchCategories.map((category) => {
            const Icon = ICONS[category.icon]
            const progress = metrics.byCategory.find((item) => item.id === category.id)
            const percent = progress?.percent ?? 0
            const completed = progress?.completed ?? 0
            const total = progress?.total ?? category.lessons.length
            return (
              <Card key={category.id} className="flex flex-col">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                    style={{ backgroundColor: `${category.color}1a`, borderColor: `${category.color}40`, color: category.color }}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-semibold text-ink">{category.label}</h3>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{category.blurb}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="text-faint">
                      {completed} of {total} lessons
                    </span>
                    <span className="font-medium text-muted">{percent}%</span>
                  </div>
                  <ProgressBar value={percent} tone={category.color} />
                </div>

                <ul className="mt-4 flex-1 space-y-2">
                  {category.lessons.map((lesson) => {
                    const done = Boolean(completedMap[lesson.id])
                    return (
                      <li
                        key={lesson.id}
                        className="flex items-center gap-2.5 rounded-xl border border-line-soft bg-base-soft/60 p-2.5"
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            done ? 'bg-success/15 text-success' : 'bg-surface-hi text-faint'
                          }`}
                        >
                          {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-ink">{lesson.title}</p>
                          <p className="text-[11.5px] text-faint">
                            {lesson.level} · {lesson.minutes} min · +{lesson.xp} XP
                          </p>
                        </div>
                        <Button variant={done ? 'ghost' : 'soft'} size="sm" onClick={() => setActive({ lesson, color: category.color, label: category.label })}>
                          {done ? 'Review' : 'Start'}
                        </Button>
                      </li>
                    )
                  })}
                </ul>

                <p className="mt-4 flex items-start gap-1.5 border-t border-line-soft pt-3 text-[11.5px] leading-snug text-faint">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-hi" />
                  {category.nextPhase}
                </p>
              </Card>
            )
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Completed lessons" subtitle="Your finished sessions, most recent first." icon={<CheckCircle2 className="h-4 w-4" />} />
          {completedList.length ? (
            <ul className="mt-4 space-y-2">
              {completedList.slice(0, 8).map(({ entry, lesson }) => (
                <li key={lesson.id} className="flex items-center gap-3 rounded-xl border border-line-soft bg-base-soft/60 p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success/15 text-success">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-ink">{lesson.title}</p>
                    <p className="text-[11.5px] text-faint">
                      {CATEGORY_LABEL[lesson.category]} · finished {dateShort(entry.completedAt.slice(0, 10))}
                      {entry.score !== null ? ` · ${entry.score} correct` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={<BookOpen className="h-5 w-5" />}
                title="No completed lessons yet"
                description="Start any lesson above and mark it complete to see it here and in your Progress Centre."
              />
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Practice log" subtitle="Short sessions add up — every entry here is saved to your profile." icon={<Timer className="h-4 w-4" />} />
          {practiceLog.length ? (
            <ul className="mt-4 space-y-2">
              {practiceLog.map((entry) => {
                const label = CATEGORY_LABEL[entry.category] ?? entry.category
                return (
                  <li key={entry.id} className="flex items-center gap-3 rounded-xl border border-line-soft bg-base-soft/60 p-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-hi">
                      <Timer className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-ink">
                        {label} · {entry.minutes} min
                      </p>
                      <p className="text-[11.5px] text-faint">{dateShort(entry.date)}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-line bg-base-soft/50 px-4 py-6 text-center text-[13px] leading-relaxed text-muted">
              Nothing logged yet. Completing a lesson records its minutes here, so your streak and weekly French progress stay honest.
            </p>
          )}
        </Card>
      </div>

      <LessonModal
        lesson={active?.lesson ?? null}
        categoryLabel={active?.label ?? ''}
        color={active?.color ?? '#3988F7'}
        alreadyDone={Boolean(active && completedMap[active.lesson.id])}
        onClose={() => setActive(null)}
      />
    </div>
  )
}
