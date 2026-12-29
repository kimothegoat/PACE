/**
 * Deterministic slot planner (rule-based, no AI).
 *
 * It is intentionally transparent: tasks are ordered by priority, then by
 * duration, and placed into the earliest free gap between fixed commitments
 * inside the user's active day window. The client labels the result as a
 * rule-based draft plan, because no AI scheduling provider is connected yet.
 */

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

export function timeToMinutes(value) {
  if (typeof value !== 'string') return null
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

export function minutesToTime(total) {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(total)))
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function subtractIntervals(start, end, busy) {
  let gaps = [{ start, end }]
  for (const block of busy) {
    const next = []
    for (const gap of gaps) {
      if (block.end <= gap.start || block.start >= gap.end) {
        next.push(gap)
        continue
      }
      if (block.start > gap.start) next.push({ start: gap.start, end: Math.min(block.start, gap.end) })
      if (block.end < gap.end) next.push({ start: Math.max(block.end, gap.start), end: gap.end })
    }
    gaps = next
  }
  return gaps.filter((gap) => gap.end > gap.start)
}

function weekdayOf(dateString) {
  const [y, m, d] = dateString.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

/**
 * @param {object} input
 * @param {Array} input.tasks            all saved tasks
 * @param {Array} input.commitments      fixed commitments
 * @param {string} input.date            ISO date (YYYY-MM-DD)
 * @param {string} input.dayStart        e.g. "07:30"
 * @param {string} input.dayEnd          e.g. "22:30"
 * @param {number} [input.bufferMinutes] breathing room between blocks
 */
export function buildDraftSchedule({
  tasks,
  commitments,
  date,
  dayStart = '07:30',
  dayEnd = '22:30',
  bufferMinutes = 10,
}) {
  const windowStart = timeToMinutes(dayStart) ?? 450
  const windowEnd = timeToMinutes(dayEnd) ?? 1350
  const weekday = weekdayOf(date)

  const busy = commitments
    .filter((c) => Array.isArray(c.days) && c.days.includes(weekday))
    .map((c) => ({ start: timeToMinutes(c.start), end: timeToMinutes(c.end) }))
    .filter((b) => b.start !== null && b.end !== null && b.end > b.start)
    .sort((a, b) => a.start - b.start)

  const dayTasks = tasks.filter((t) => t.date === date)
  const movable = dayTasks
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const p = (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1)
      if (p !== 0) return p
      return (b.durationMin || 30) - (a.durationMin || 30)
    })

  const gaps = subtractIntervals(windowStart, windowEnd, busy).map((gap) => ({ ...gap }))
  const placed = []
  const unscheduled = []
  const updates = new Map()

  for (const task of movable) {
    const duration = Math.max(5, Math.min(480, Number(task.durationMin) || 30))
    const slotIndex = gaps.findIndex((gap) => gap.end - gap.start >= duration)
    if (slotIndex === -1) {
      unscheduled.push({ id: task.id, title: task.title, reason: 'No free window long enough today' })
      continue
    }
    const gap = gaps[slotIndex]
    const start = gap.start
    const end = start + duration
    updates.set(task.id, minutesToTime(start))
    placed.push({ id: task.id, title: task.title, start: minutesToTime(start), durationMin: duration })
    gap.start = end + bufferMinutes
    if (gap.end - gap.start < 5) gaps.splice(slotIndex, 1)
  }

  return { updates, placed, unscheduled }
}
