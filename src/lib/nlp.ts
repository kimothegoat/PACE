import { addDays, minutesToTime, nowMinutes, pad, toISO } from './dates'
import type { Priority, TaskCategory, TaskDraft } from './types'

export interface ParseResult {
  draft: TaskDraft
  /** Human-readable list of what the parser understood, shown as chips in the UI. */
  matched: string[]
}

const CATEGORY_KEYWORDS: { category: TaskCategory; words: string[] }[] = [
  { category: 'french', words: ['french', 'français', 'francais', 'vocabulary', 'grammar', 'grammaire', 'pronunciation', 'listening', 'speaking'] },
  { category: 'fitness', words: ['workout', 'gym', 'run', 'running', 'training', 'stretch', 'stretching', 'fitness', 'exercise'] },
  { category: 'study', words: ['study', 'revise', 'revision', 'homework', 'maths', 'math', 'exam', 'coursework', 'essay', 'read chapter'] },
  { category: 'work', words: ['work', 'meeting', 'email', 'project', 'client', 'shift'] },
  { category: 'relax', words: ['relax', 'rest', 'walk', 'read', 'reading', 'music', 'meditate', 'break', 'journal'] },
  { category: 'personal', words: ['clean', 'groceries', 'cook', 'laundry', 'call', 'appointment', 'chores'] },
]

const WEEKDAY_LOOKUP: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sun: 0,
  mon: 1,
  tue: 2,
  tues: 2,
  wed: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  fri: 5,
  sat: 6,
}

function nextWeekday(from: Date, targetDay: number): Date {
  const candidate = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  let delta = (targetDay - candidate.getDay() + 7) % 7
  if (delta === 0) delta = 7
  return addDays(candidate, delta)
}

function titleCase(value: string): string {
  const clean = value.replace(/\s+/g, ' ').trim()
  if (!clean) return 'New task'
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

/**
 * Deterministic, on-device parser for the AI Planner quick input.
 * It converts natural language into a task draft using local rules; it is not
 * an AI model and does not send anything to a server.
 */
export function parseTaskInput(input: string, now = new Date()): ParseResult {
  let working = ` ${input.toLowerCase()} `
  const matched: string[] = []
  const todayISO = toISO(now)

  let date = todayISO
  let dateMatched = false

  // --- Date -------------------------------------------------------------
  if (/\btomorrow\b/.test(working)) {
    date = toISO(addDays(now, 1))
    dateMatched = true
    matched.push(`Date: ${date}`)
    working = working.replace(/\btomorrow\b/, ' ')
  } else if (/\btoday\b/.test(working)) {
    dateMatched = true
    matched.push(`Date: ${date}`)
    working = working.replace(/\btoday\b/, ' ')
  } else if (/\btonight\b/.test(working)) {
    dateMatched = true
    matched.push(`Date: ${date} (evening)`)
    working = working.replace(/\btonight\b/, ' ')
  } else {
    const weekdayMatch = /\b(next\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues?|wed|thurs?|fri|sat)\b/.exec(working)
    if (weekdayMatch) {
      const target = WEEKDAY_LOOKUP[weekdayMatch[2]]
      if (target !== undefined) {
        const base = weekdayMatch[1] ? addDays(now, 7) : now
        date = toISO(nextWeekday(base, target))
        dateMatched = true
        matched.push(`Date: ${date}`)
        working = working.replace(weekdayMatch[0], ' ')
      }
    }
  }

  // --- Duration ---------------------------------------------------------
  let durationMin = 30
  let durationMatched = false
  const hourMinuteDuration = /\b(?:for\s+)?(\d+)\s*h(?:ours?)?\s*(\d{1,2})\b/.exec(working)
  const hourDuration = /\b(?:for\s+)?(\d+(?:\.\d+)?)\s*(?:h|hours?|hrs?)\b/.exec(working)
  const minuteDuration = /\b(?:for\s+)?(\d{1,3})\s*(?:min|mins|minutes?)\b/.exec(working)
  if (hourMinuteDuration) {
    durationMin = Number(hourMinuteDuration[1]) * 60 + Number(hourMinuteDuration[2])
    durationMatched = true
    working = working.replace(hourMinuteDuration[0], ' ')
  } else if (hourDuration) {
    durationMin = Math.round(Number(hourDuration[1]) * 60)
    durationMatched = true
    working = working.replace(hourDuration[0], ' ')
  } else if (minuteDuration) {
    durationMin = Number(minuteDuration[1])
    durationMatched = true
    working = working.replace(minuteDuration[0], ' ')
  }
  durationMin = Math.max(5, Math.min(480, durationMin))

  // --- Time -------------------------------------------------------------
  let timeMinutes: number | null = null
  const ampm = /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/.exec(working)
  const clock = /\b(?:at\s+)?(\d{1,2}):(\d{2})\b/.exec(working)
  const bareHour = /\bat\s+(\d{1,2})\b/.exec(working)
  if (ampm) {
    let hour = Number(ampm[1]) % 12
    if (ampm[3] === 'pm') hour += 12
    timeMinutes = hour * 60 + Number(ampm[2] || 0)
    working = working.replace(ampm[0], ' ')
  } else if (clock) {
    timeMinutes = Number(clock[1]) * 60 + Number(clock[2])
    working = working.replace(clock[0], ' ')
  } else if (bareHour) {
    const hour = Number(bareHour[1])
    timeMinutes = hour * 60
    working = working.replace(bareHour[0], ' ')
  } else if (/\bmorning\b/.test(working)) {
    timeMinutes = 9 * 60
    working = working.replace(/\bmorning\b/, ' ')
  } else if (/\bafternoon\b/.test(working)) {
    timeMinutes = 14 * 60
    working = working.replace(/\bafternoon\b/, ' ')
  } else if (/\bevening\b|\btonight\b/.test(working)) {
    timeMinutes = 19 * 60
    working = working.replace(/\bevening\b/, ' ')
  }

  if (timeMinutes !== null) {
    timeMinutes = Math.max(0, Math.min(23 * 60 + 45, timeMinutes))
    matched.push(`Time: ${minutesToTime(timeMinutes)}`)
  } else if (date === todayISO) {
    const nextSlot = Math.ceil((nowMinutes(now) + 15) / 30) * 30
    timeMinutes = Math.max(7 * 60 + 30, Math.min(21 * 60 + 30, nextSlot))
    matched.push(`Time: ${minutesToTime(timeMinutes)} (next slot)`)
  } else {
    timeMinutes = 9 * 60
    matched.push('Time: 09:00 (default)')
  }

  // --- Priority ---------------------------------------------------------
  let priority: Priority = 'medium'
  if (/\b(high priority|urgent|important|top priority)\b/.test(working)) {
    priority = 'high'
    working = working.replace(/\b(high priority|urgent|important|top priority)\b/, ' ')
    matched.push('Priority: high')
  } else if (/\b(low priority|whenever|someday)\b/.test(working)) {
    priority = 'low'
    working = working.replace(/\b(low priority|whenever|someday)\b/, ' ')
    matched.push('Priority: low')
  } else if (/\bmedium priority\b/.test(working)) {
    working = working.replace(/\bmedium priority\b/, ' ')
  }

  // --- Category ---------------------------------------------------------
  let category: TaskCategory = 'personal'
  outer: for (const group of CATEGORY_KEYWORDS) {
    for (const word of group.words) {
      const pattern = new RegExp(`\\b${word}\\b`)
      if (pattern.test(working)) {
        category = group.category
        working = working.replace(pattern, ' ')
        matched.push(`Category: ${group.category}`)
        break outer
      }
    }
  }

  if (durationMatched) matched.push(`Duration: ${durationMin} min`)
  if (!dateMatched) matched.unshift('Date: today')

  const title = titleCase(working.replace(/\s+/g, ' '))
  return {
    draft: {
      title: title.slice(0, 120),
      date,
      start: `${pad(Math.floor(timeMinutes / 60))}:${pad(timeMinutes % 60)}`,
      durationMin,
      priority,
      category,
    },
    matched,
  }
}
