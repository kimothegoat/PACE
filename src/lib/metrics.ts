import { allLessons, frenchCategories, findLesson } from '@/data/french'
import { fitnessPlan } from '@/data/fitness'
import { addDays, dayDiff, nowMinutes, startOfWeek, timeToMinutes, toISO, weekDates } from './dates'
import type { PaceState, Task } from './types'

export function completion(tasks: Task[]): { total: number; done: number; percent: number } {
  const total = tasks.length
  const done = tasks.filter((t) => t.completed).length
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export function sortByStart(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => a.start.localeCompare(b.start) || b.priority.localeCompare(a.priority))
}

export function splitTasks(tasks: Task[]): { saved: Task[]; sample: Task[] } {
  return {
    saved: tasks.filter((t) => !t.sample),
    sample: tasks.filter((t) => t.sample),
  }
}

export interface NextTaskInfo {
  task: Task
  status: 'in-progress' | 'upcoming'
  minutesUntil: number
}

export function nextTask(tasks: Task[], now = new Date()): NextTaskInfo | null {
  const current = nowMinutes(now)
  const open = sortByStart(tasks).filter((t) => !t.completed)
  if (!open.length) return null
  const inProgress = open.find((t) => timeToMinutes(t.start) <= current && timeToMinutes(t.start) + t.durationMin > current)
  if (inProgress) return { task: inProgress, status: 'in-progress', minutesUntil: 0 }
  const upcoming = open.find((t) => timeToMinutes(t.start) > current)
  if (upcoming) return { task: upcoming, status: 'upcoming', minutesUntil: timeToMinutes(upcoming.start) - current }
  return { task: open[0], status: 'upcoming', minutesUntil: 0 }
}

export interface FrenchMetrics {
  totalLessons: number
  completedLessons: number
  percent: number
  xp: number
  minutesToday: number
  minutesThisWeek: number
  practiceDays: Set<string>
  streak: number
  byCategory: {
    id: string
    label: string
    color: string
    total: number
    completed: number
    percent: number
  }[]
  nextLessons: { id: string; title: string; category: string; categoryLabel: string; color: string; minutes: number; xp: number }[]
}

export function frenchMetrics(state: PaceState, today = new Date()): FrenchMetrics {
  const completed = state.french.completedLessons
  const todayISO = toISO(today)
  const week = weekDates(today)

  const byCategory = frenchCategories.map((category) => {
    const total = category.lessons.length
    const done = category.lessons.filter((lesson) => completed[lesson.id]).length
    return {
      id: category.id,
      label: category.label,
      color: category.color,
      total,
      completed: done,
      percent: total === 0 ? 0 : Math.round((done / total) * 100),
    }
  })

  const completedLessons = allLessons.filter((lesson) => completed[lesson.id]).length
  const xp = allLessons.reduce((sum, lesson) => sum + (completed[lesson.id] ? lesson.xp : 0), 0)

  const practiceDays = new Set(state.french.practiceLog.map((entry) => entry.date))
  for (const lesson of allLessons) {
    const record = completed[lesson.id]
    if (record) practiceDays.add(record.completedAt.slice(0, 10))
  }

  const minutesToday = state.french.practiceLog
    .filter((entry) => entry.date === todayISO)
    .reduce((sum, entry) => sum + entry.minutes, 0)
  const minutesThisWeek = state.french.practiceLog
    .filter((entry) => week.includes(entry.date))
    .reduce((sum, entry) => sum + entry.minutes, 0)

  // A streak is the run of days up to today that contain some practice. Today
  // does not break the streak until the day is over.
  let streak = 0
  let cursor = today
  if (!practiceDays.has(todayISO)) cursor = addDays(today, -1)
  while (practiceDays.has(toISO(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }

  const nextLessons = allLessons
    .filter((lesson) => !completed[lesson.id])
    .slice(0, 3)
    .map((lesson) => {
      const category = findLesson(lesson.id)!.category
      return {
        id: lesson.id,
        title: lesson.title,
        category: lesson.category,
        categoryLabel: category.label,
        color: category.color,
        minutes: lesson.minutes,
        xp: lesson.xp,
      }
    })

  return {
    totalLessons: allLessons.length,
    completedLessons,
    percent: allLessons.length === 0 ? 0 : Math.round((completedLessons / allLessons.length) * 100),
    xp,
    minutesToday,
    minutesThisWeek,
    practiceDays,
    streak,
    byCategory,
    nextLessons,
  }
}

export interface FitnessMetrics {
  weekStart: string
  weekDates: string[]
  plannedSessions: number
  completedSessions: number
  percent: number
  minutes: number
  restDays: number
  target: number
  days: {
    id: string
    jsDay: number
    dayLabel: string
    title: string
    rest: boolean
    completed: boolean
    durationMin: number
    iso: string
  }[]
}

export function fitnessMetrics(state: PaceState, today = new Date()): FitnessMetrics {
  const weekStartDate = startOfWeek(today)
  const weekStart = toISO(weekStartDate)
  const dates = weekDates(today)
  const completions = state.fitness.completions

  const days = fitnessPlan.map((workout, index) => {
    const key = `${weekStart}:${workout.id}`
    const record = completions[key]
    return {
      id: workout.id,
      jsDay: workout.jsDay,
      dayLabel: workout.dayLabel,
      title: workout.title,
      rest: workout.rest,
      completed: Boolean(record),
      durationMin: record?.minutes ?? workout.durationMin,
      iso: dates[index],
    }
  })

  const plannedSessions = fitnessPlan.filter((workout) => !workout.rest).length
  const completedSessions = days.filter((day) => !day.rest && day.completed).length
  const minutes = days.reduce((sum, day) => {
    const record = completions[`${weekStart}:${day.id}`]
    return sum + (record?.minutes ?? 0)
  }, 0)

  return {
    weekStart,
    weekDates: dates,
    plannedSessions,
    completedSessions,
    percent: plannedSessions === 0 ? 0 : Math.round((completedSessions / plannedSessions) * 100),
    minutes,
    restDays: days.filter((day) => day.rest).length,
    target: state.fitness.weeklyTarget,
    days,
  }
}

export interface WeeklyPoint {
  iso: string
  label: string
  percent: number
  done: number
  total: number
  isToday: boolean
}

export function weeklyProductivity(tasksByDate: (iso: string) => Task[], today = new Date()): WeeklyPoint[] {
  const dates = weekDates(today)
  const todayISO = toISO(today)
  return dates.map((iso) => {
    const stats = completion(tasksByDate(iso))
    return {
      iso,
      label: ['M', 'T', 'W', 'T', 'F', 'S', 'S'][dates.indexOf(iso)],
      percent: stats.percent,
      done: stats.done,
      total: stats.total,
      isToday: iso === todayISO,
    }
  })
}

export interface Achievement {
  id: string
  title: string
  detail: string
  icon: 'spark' | 'check' | 'calendar' | 'language' | 'dumbbell' | 'trophy'
  current: number
  target: number
  unlocked: boolean
}

export function achievements(state: PaceState, today = new Date()): Achievement[] {
  const savedTasks = state.tasks
  const completedSaved = savedTasks.filter((t) => t.completed).length
  const week = weekDates(today)

  const weeklyTaskWins = savedTasks.filter((t) => {
    if (!t.completedAt) return false
    return week.includes(t.completedAt.slice(0, 10))
  }).length

  const french = frenchMetrics(state, today)
  const fitness = fitnessMetrics(state, today)

  return [
    {
      id: 'first-saved-task',
      title: 'First real task',
      detail: 'Add your own task to PACE instead of only browsing samples.',
      icon: 'spark',
      current: Math.min(savedTasks.length, 1),
      target: 1,
      unlocked: savedTasks.length >= 1,
    },
    {
      id: 'first-completion',
      title: 'Follow-through',
      detail: 'Complete one of your saved tasks.',
      icon: 'check',
      current: Math.min(completedSaved, 1),
      target: 1,
      unlocked: completedSaved >= 1,
    },
    {
      id: 'weekly-five',
      title: 'Steady week',
      detail: 'Complete 5 saved tasks within one week.',
      icon: 'calendar',
      current: Math.min(weeklyTaskWins, 5),
      target: 5,
      unlocked: weeklyTaskWins >= 5,
    },
    {
      id: 'french-first',
      title: 'Bonjour',
      detail: 'Finish your first French lesson.',
      icon: 'language',
      current: Math.min(french.completedLessons, 1),
      target: 1,
      unlocked: french.completedLessons >= 1,
    },
    {
      id: 'french-five',
      title: 'Building fluency',
      detail: 'Finish 5 French lessons across any category.',
      icon: 'language',
      current: Math.min(french.completedLessons, 5),
      target: 5,
      unlocked: french.completedLessons >= 5,
    },
    {
      id: 'fitness-first',
      title: 'First session',
      detail: 'Log your first workout this week.',
      icon: 'dumbbell',
      current: Math.min(fitness.completedSessions, 1),
      target: 1,
      unlocked: fitness.completedSessions >= 1,
    },
    {
      id: 'fitness-three',
      title: 'Three sessions in a week',
      detail: 'Log 3 workouts between Monday and Sunday.',
      icon: 'dumbbell',
      current: Math.min(fitness.completedSessions, 3),
      target: 3,
      unlocked: fitness.completedSessions >= 3,
    },
    {
      id: 'balanced-week',
      title: 'Balanced week',
      detail: 'Complete a task in every tracked area within one week.',
      icon: 'trophy',
      current: Math.min(balancedAreas(state, week).count, 3),
      target: 3,
      unlocked: balancedAreas(state, week).count >= 3,
    },
  ]
}

function balancedAreas(state: PaceState, week: string[]) {
  const areas = new Set<string>()
  for (const task of state.tasks) {
    if (task.completed && task.completedAt && week.includes(task.completedAt.slice(0, 10))) {
      if (task.category === 'french') areas.add('french')
      if (task.category === 'fitness') areas.add('fitness')
      if (task.category === 'study' || task.category === 'work') areas.add('focus')
    }
  }
  for (const [lessonId, record] of Object.entries(state.french.completedLessons)) {
    if (week.includes(record.completedAt.slice(0, 10)) && findLesson(lessonId)) areas.add('french')
  }
  for (const [key, record] of Object.entries(state.fitness.completions)) {
    if (week.includes(record.completedAt.slice(0, 10))) areas.add('fitness')
  }
  return { count: areas.size, areas }
}

export type RecommendationTone = 'focus' | 'french' | 'fitness' | 'balance'

export interface Recommendation {
  id: string
  tone: RecommendationTone
  title: string
  detail: string
  to?: string
}

/**
 * Local, rule-based suggestions. They are labelled as coming from PACE rules,
 * not from an AI model, until the assistant integration is connected.
 */
export function recommendations(
  todayTasks: Task[],
  state: PaceState,
  today = new Date(),
): Recommendation[] {
  const items: Recommendation[] = []
  const current = nowMinutes(today)
  const open = sortByStart(todayTasks.filter((t) => !t.completed))
  const french = frenchMetrics(state, today)
  const fitness = fitnessMetrics(state, today)
  const todayISO = toISO(today)

  const next = open[0]
  if (next) {
    const until = timeToMinutes(next.start) - current
    items.push({
      id: 'next-task',
      tone: 'focus',
      title: until > 0 ? `${next.title} starts in ${until} min` : `${next.title} is ready when you are`,
      detail:
        next.priority === 'high'
          ? 'This is one of your high-priority items, so start with a single small step.'
          : 'Give it one focused block — your other tasks can wait their turn.',
      to: '/planner',
    })
  } else {
    items.push({
      id: 'open-day',
      tone: 'balance',
      title: 'Nothing open on today’s list',
      detail: 'Add one task you would feel good finishing, or take the win and rest.',
      to: '/planner',
    })
  }

  if (french.minutesToday < state.french.targetMinutesPerDay) {
    const remaining = state.french.targetMinutesPerDay - french.minutesToday
    items.push({
      id: 'french-daily',
      tone: 'french',
      title: `French: ${remaining} min to reach today’s goal`,
      detail: french.nextLessons[0]
        ? `Next up: "${french.nextLessons[0].title}" (${french.nextLessons[0].categoryLabel}).`
        : 'All lessons are complete — review your saved phrases aloud.',
      to: '/french',
    })
  } else {
    items.push({
      id: 'french-done',
      tone: 'french',
      title: 'French goal reached today',
      detail: 'Practise saying one phrase out loud to lock it in.',
      to: '/french',
    })
  }

  const todayWorkout = fitness.days.find((day) => day.iso === todayISO)
  if (todayWorkout && !todayWorkout.rest && !todayWorkout.completed) {
    items.push({
      id: 'fitness-today',
      tone: 'fitness',
      title: `Workout today: ${todayWorkout.title}`,
      detail: `${todayWorkout.durationMin} min, no equipment needed. Log it once you finish.`,
      to: '/fitness',
    })
  } else if (fitness.completedSessions < fitness.target) {
    items.push({
      id: 'fitness-week',
      tone: 'fitness',
      title: `${fitness.target - fitness.completedSessions} workout(s) to go this week`,
      detail: 'Pick the day that already has the most free space in your schedule.',
      to: '/fitness',
    })
  } else {
    items.push({
      id: 'fitness-complete',
      tone: 'fitness',
      title: 'Weekly workout goal complete',
      detail: 'Rest days are part of the plan — recovery makes the next session easier.',
      to: '/fitness',
    })
  }

  const misc = state.tasks.filter((t) => !t.completed && t.date < todayISO).length
  if (misc > 0) {
    items.push({
      id: 'past-due',
      tone: 'balance',
      title: `${misc} task(s) from earlier days are still open`,
      detail: 'Reschedule the ones that still matter and drop the rest — no guilt needed.',
      to: '/planner',
    })
  }

  return items.slice(0, 4)
}

export function dayOffsetLabel(iso: string, todayISO: string): string {
  const diff = dayDiff(todayISO, iso)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return iso === todayISO ? 'Today' : iso
}
