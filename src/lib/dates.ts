export const pad = (n: number) => String(n).padStart(2, '0')

export function toISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function fromISO(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

/** Monday-first week start for the given date. */
export function startOfWeek(date: Date): Date {
  const day = date.getDay() // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day
  return addDays(new Date(date.getFullYear(), date.getMonth(), date.getDate()), diff)
}

export function weekDates(date: Date): string[] {
  const start = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => toISO(addDays(start, i)))
}

export function dayOfWeek(date: Date): number {
  return date.getDay()
}

export function timeToMinutes(value: string): number {
  const [h, m] = value.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function minutesToTime(total: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(total)))
  return `${pad(Math.floor(clamped / 60))}:${pad(clamped % 60)}`
}

export function nowMinutes(date = new Date()): number {
  return date.getHours() * 60 + date.getMinutes()
}

export function formatTime(value: string): string {
  return value.slice(0, 5)
}

export function formatTimeRange(start: string, durationMin: number): string {
  return `${formatTime(start)} – ${minutesToTime(timeToMinutes(start) + durationMin)}`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${pad(m)}m` : `${h}h`
}

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** Weekday labels ordered Monday → Sunday. */
export const WEEK_ORDER: { short: string; long: string; jsDay: number }[] = [
  { short: 'Mon', long: 'Monday', jsDay: 1 },
  { short: 'Tue', long: 'Tuesday', jsDay: 2 },
  { short: 'Wed', long: 'Wednesday', jsDay: 3 },
  { short: 'Thu', long: 'Thursday', jsDay: 4 },
  { short: 'Fri', long: 'Friday', jsDay: 5 },
  { short: 'Sat', long: 'Saturday', jsDay: 6 },
  { short: 'Sun', long: 'Sunday', jsDay: 0 },
]

export function weekdayShort(iso: string): string {
  return WEEKDAYS_SHORT[fromISO(iso).getDay()]
}

export function weekdayLong(iso: string): string {
  return WEEKDAYS_LONG[fromISO(iso).getDay()]
}

export function dateLong(date: Date): string {
  return `${WEEKDAYS_LONG[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`
}

export function dateShort(iso: string): string {
  const d = fromISO(iso)
  return `${WEEKDAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`
}

export function dayDiff(from: string, to: string): number {
  const a = fromISO(from).getTime()
  const b = fromISO(to).getTime()
  return Math.round((b - a) / 86400000)
}

export function relativeDayLabel(iso: string, todayISO: string): string {
  const diff = dayDiff(todayISO, iso)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 1 && diff < 7) return weekdayLong(iso)
  return dateShort(iso)
}

export function greeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'P'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}
