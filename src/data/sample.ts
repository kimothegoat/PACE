import { addDays, minutesToTime, nowMinutes, timeToMinutes, toISO } from '@/lib/dates'
import type { Commitment, Priority, Task, TaskCategory } from '@/lib/types'

/**
 * Built-in example data. Sample items are generated on the device relative to
 * the current day, are always labelled "Sample" in the UI and are never written
 * to the saved account data.
 */

interface Template {
  start: string
  title: string
  durationMin: number
  priority: Priority
  category: TaskCategory
  notes?: string
}

const SCHOOL_DAYS = (date: Date) => date.getDay() >= 1 && date.getDay() <= 5

function templatesFor(date: Date): Template[] {
  const day = date.getDay()
  if (SCHOOL_DAYS(date)) {
    const isTrainingDay = day === 1 || day === 3 || day === 5
    return [
      { start: '07:45', title: 'Morning routine & stretch', durationMin: 20, priority: 'low', category: 'personal' },
      { start: '08:15', title: 'Breakfast & plan the day', durationMin: 15, priority: 'low', category: 'personal' },
      { start: '16:15', title: 'Study: mathematics – quadratics', durationMin: 45, priority: 'high', category: 'study' },
      { start: '17:10', title: 'French: vocabulary flashcards', durationMin: 20, priority: 'medium', category: 'french' },
      {
        start: '17:40',
        title: isTrainingDay ? 'Home workout – full body' : 'Mobility & core session',
        durationMin: isTrainingDay ? 30 : 20,
        priority: 'medium',
        category: 'fitness',
      },
      { start: '20:15', title: 'Reading before bed', durationMin: 30, priority: 'low', category: 'relax' },
    ]
  }
  if (day === 6) {
    return [
      { start: '09:30', title: 'Long walk outside', durationMin: 60, priority: 'low', category: 'relax' },
      { start: '11:00', title: 'French: listening practice', durationMin: 25, priority: 'medium', category: 'french' },
      { start: '15:00', title: 'Home workout – lower body', durationMin: 35, priority: 'medium', category: 'fitness' },
      { start: '17:00', title: 'Tidy room & reset desk', durationMin: 30, priority: 'low', category: 'personal' },
    ]
  }
  return [
    { start: '10:00', title: 'French: writing journal', durationMin: 20, priority: 'medium', category: 'french' },
    { start: '11:30', title: 'Weekly review & plan next week', durationMin: 30, priority: 'high', category: 'study' },
    { start: '16:00', title: 'Call family', durationMin: 20, priority: 'low', category: 'personal' },
    { start: '18:00', title: 'Rest day: gentle stretching', durationMin: 15, priority: 'low', category: 'relax' },
  ]
}

export function sampleTasksForDate(iso: string, todayISO: string): Task[] {
  const date = new Date(`${iso}T00:00:00`)
  const templates = templatesFor(date)
  const isPast = iso < todayISO
  const isToday = iso === todayISO
  const now = nowMinutes()

  return templates.map((template, index) => {
    const endMinutes = timeToMinutes(template.start) + template.durationMin
    let completed = false
    if (isPast) completed = true
    else if (isToday) completed = endMinutes <= now

    return {
      id: `sample-${iso}-${index}`,
      title: template.title,
      date: iso,
      start: template.start,
      durationMin: template.durationMin,
      priority: template.priority,
      category: template.category,
      notes: template.notes ?? '',
      completed,
      completedAt: completed ? `${iso}T${minutesToTime(endMinutes)}:00.000Z` : null,
      createdAt: `${iso}T06:00:00.000Z`,
      updatedAt: `${iso}T06:00:00.000Z`,
      sample: true,
    }
  })
}

export function sampleCommitments(): Commitment[] {
  const stamp = '2025-01-01T00:00:00.000Z'
  return [
    {
      id: 'sample-commitment-school',
      title: 'School',
      days: [1, 2, 3, 4, 5],
      start: '08:30',
      end: '15:30',
      kind: 'school',
      createdAt: stamp,
      updatedAt: stamp,
      sample: true,
    },
    {
      id: 'sample-commitment-dinner',
      title: 'Family dinner',
      days: [0, 1, 2, 3, 4, 5, 6],
      start: '19:00',
      end: '19:45',
      kind: 'personal',
      createdAt: stamp,
      updatedAt: stamp,
      sample: true,
    },
  ]
}

/** A full sample week used for the weekly productivity preview. */
export function sampleRange(todayISO: string, fromOffset: number, toOffset: number): Task[] {
  const base = new Date(`${todayISO}T00:00:00`)
  const items: Task[] = []
  for (let offset = fromOffset; offset <= toOffset; offset += 1) {
    items.push(...sampleTasksForDate(toISO(addDays(base, offset)), todayISO))
  }
  return items
}
