import express from 'express'
import path from 'node:path'
import fs from 'node:fs'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { readState, writeState, resetState } from './store.js'
import { buildDraftSchedule, timeToMinutes } from './planner.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const PORT = Number(process.env.PORT) || 3000

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '128kb' }))

/* ------------------------------------------------------------------ */
/* Validation helpers                                                  */
/* ------------------------------------------------------------------ */

const PRIORITIES = ['high', 'medium', 'low']
const CATEGORIES = ['study', 'french', 'fitness', 'work', 'personal', 'relax']
const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

function text(value, field, { required = false, max = 160 } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw new HttpError(400, 'invalid_request', `"${field}" is required.`)
    return undefined
  }
  if (typeof value !== 'string') throw new HttpError(400, 'invalid_request', `"${field}" must be text.`)
  const trimmed = value.trim().slice(0, max)
  if (required && !trimmed) throw new HttpError(400, 'invalid_request', `"${field}" is required.`)
  return trimmed
}

function time(value, field, { required = false } = {}) {
  const input = text(value, field, { required, max: 5 })
  if (input === undefined) return undefined
  if (!TIME_RE.test(input)) throw new HttpError(400, 'invalid_request', `"${field}" must use HH:MM (24h).`)
  return input.length === 4 ? `0${input}` : input
}

function isoDate(value, field, { required = false } = {}) {
  const input = text(value, field, { required, max: 10 })
  if (input === undefined) return undefined
  if (!DATE_RE.test(input)) throw new HttpError(400, 'invalid_request', `"${field}" must be an ISO date (YYYY-MM-DD).`)
  return input
}

function oneOf(value, field, allowed, fallback) {
  if (value === undefined || value === null || value === '') return fallback
  if (!allowed.includes(value)) {
    throw new HttpError(400, 'invalid_request', `"${field}" must be one of: ${allowed.join(', ')}.`)
  }
  return value
}

function int(value, field, { min = 0, max = 100000, fallback } = {}) {
  if (value === undefined || value === null || value === '') return fallback
  const n = Number(value)
  if (!Number.isFinite(n)) throw new HttpError(400, 'invalid_request', `"${field}" must be a number.`)
  return Math.max(min, Math.min(max, Math.round(n)))
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

const api = express.Router()

api.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'pace', time: new Date().toISOString() })
})

api.get('/state', (_req, res) => {
  res.json(readState())
})

api.post('/state/reset', (_req, res) => {
  res.json(resetState())
})

api.patch('/profile', (req, res) => {
  const name = text(req.body?.name, 'name', { max: 40 })
  const goal = text(req.body?.goal, 'goal', { max: 240 })
  const state = writeState((s) => {
    if (name !== undefined) {
      s.profile.name = name || 'Friend'
      s.profile.avatarInitials = null
    }
    if (goal !== undefined) s.profile.goal = goal
    return s
  })
  res.json({ profile: state.profile })
})

api.patch('/settings', (req, res) => {
  const body = req.body || {}
  const showSampleData = typeof body.showSampleData === 'boolean' ? body.showSampleData : undefined
  const dayStart = time(body.dayStart, 'dayStart')
  const dayEnd = time(body.dayEnd, 'dayEnd')
  const focusTargetMinutes = int(body.focusTargetMinutes, 'focusTargetMinutes', { min: 15, max: 960 })
  const state = writeState((s) => {
    if (showSampleData !== undefined) s.settings.showSampleData = showSampleData
    if (dayStart !== undefined) s.settings.dayStart = dayStart
    if (dayEnd !== undefined) s.settings.dayEnd = dayEnd
    if (focusTargetMinutes !== undefined) s.settings.focusTargetMinutes = focusTargetMinutes
    if (timeToMinutes(s.settings.dayEnd) <= timeToMinutes(s.settings.dayStart)) {
      throw new HttpError(400, 'invalid_request', '"dayEnd" must be after "dayStart".')
    }
    return s
  })
  res.json({ settings: state.settings })
})

/* ----------------------------- Tasks ------------------------------ */

function readTaskPayload(body, { partial = false } = {}) {
  const payload = {}
  const title = text(body?.title, 'title', { required: !partial, max: 120 })
  if (title !== undefined) payload.title = title
  const date = isoDate(body?.date, 'date', { required: !partial })
  if (date !== undefined) payload.date = date
  const start = time(body?.start, 'start', { required: !partial })
  if (start !== undefined) payload.start = start
  const durationMin = int(body?.durationMin, 'durationMin', { min: 5, max: 480, fallback: partial ? undefined : 30 })
  if (durationMin !== undefined) payload.durationMin = durationMin
  const priority = body?.priority === undefined ? undefined : oneOf(body.priority, 'priority', PRIORITIES, 'medium')
  if (priority !== undefined) payload.priority = priority
  const category = body?.category === undefined ? undefined : oneOf(body.category, 'category', CATEGORIES, 'personal')
  if (category !== undefined) payload.category = category
  const notes = text(body?.notes, 'notes', { max: 400 })
  if (notes !== undefined) payload.notes = notes
  if (typeof body?.completed === 'boolean') payload.completed = body.completed
  return payload
}

api.get('/tasks', (req, res) => {
  const state = readState()
  const date = isoDate(req.query.date, 'date')
  const tasks = date ? state.tasks.filter((t) => t.date === date) : state.tasks
  res.json({ tasks })
})

api.post('/tasks', (req, res) => {
  const payload = readTaskPayload(req.body)
  const now = new Date().toISOString()
  const task = {
    id: randomUUID(),
    title: payload.title,
    date: payload.date,
    start: payload.start,
    durationMin: payload.durationMin ?? 30,
    priority: payload.priority ?? 'medium',
    category: payload.category ?? 'personal',
    notes: payload.notes ?? '',
    completed: payload.completed ?? false,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  }
  writeState((s) => {
    s.tasks.push(task)
    return s
  })
  res.status(201).json({ task })
})

api.patch('/tasks/:id', (req, res) => {
  const payload = readTaskPayload(req.body, { partial: true })
  let updated = null
  writeState((s) => {
    const task = s.tasks.find((t) => t.id === req.params.id)
    if (!task) throw new HttpError(404, 'not_found', 'Task not found.')
    Object.assign(task, payload)
    task.updatedAt = new Date().toISOString()
    if (typeof payload.completed === 'boolean') {
      task.completedAt = payload.completed ? new Date().toISOString() : null
    }
    updated = task
    return s
  })
  res.json({ task: updated })
})

api.delete('/tasks/:id', (req, res) => {
  writeState((s) => {
    const index = s.tasks.findIndex((t) => t.id === req.params.id)
    if (index === -1) throw new HttpError(404, 'not_found', 'Task not found.')
    s.tasks.splice(index, 1)
    return s
  })
  res.status(204).end()
})

/* -------------------------- Commitments --------------------------- */

function readCommitmentPayload(body, { partial = false } = {}) {
  const payload = {}
  const title = text(body?.title, 'title', { required: !partial, max: 120 })
  if (title !== undefined) payload.title = title
  const start = time(body?.start, 'start', { required: !partial })
  if (start !== undefined) payload.start = start
  const end = time(body?.end, 'end', { required: !partial })
  if (end !== undefined) payload.end = end
  const kind = text(body?.kind, 'kind', { max: 40 })
  if (kind !== undefined) payload.kind = kind
  const days = body?.days
  if (days !== undefined) {
    if (!Array.isArray(days)) throw new HttpError(400, 'invalid_request', '"days" must be an array of weekdays (0-6).')
    payload.days = [...new Set(days.map((d) => Number(d)))].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).sort()
  } else if (!partial) {
    throw new HttpError(400, 'invalid_request', '"days" is required.')
  }
  const check = { ...payload }
  if (partial) {
    if (check.start && check.end && timeToMinutes(check.end) <= timeToMinutes(check.start)) {
      throw new HttpError(400, 'invalid_request', '"end" must be after "start".')
    }
    if (check.days && check.days.length === 0) throw new HttpError(400, 'invalid_request', 'Pick at least one weekday.')
  } else if (timeToMinutes(payload.end) <= timeToMinutes(payload.start)) {
    throw new HttpError(400, 'invalid_request', '"end" must be after "start".')
  } else if (!payload.days || payload.days.length === 0) {
    throw new HttpError(400, 'invalid_request', 'Pick at least one weekday.')
  }
  return payload
}

api.post('/commitments', (req, res) => {
  const payload = readCommitmentPayload(req.body)
  const now = new Date().toISOString()
  const commitment = {
    id: randomUUID(),
    title: payload.title,
    days: payload.days,
    start: payload.start,
    end: payload.end,
    kind: payload.kind || 'fixed',
    createdAt: now,
    updatedAt: now,
  }
  writeState((s) => {
    s.commitments.push(commitment)
    return s
  })
  res.status(201).json({ commitment })
})

api.patch('/commitments/:id', (req, res) => {
  const payload = readCommitmentPayload(req.body, { partial: true })
  let updated = null
  writeState((s) => {
    const commitment = s.commitments.find((c) => c.id === req.params.id)
    if (!commitment) throw new HttpError(404, 'not_found', 'Commitment not found.')
    Object.assign(commitment, payload)
    commitment.updatedAt = new Date().toISOString()
    if (timeToMinutes(commitment.end) <= timeToMinutes(commitment.start)) {
      throw new HttpError(400, 'invalid_request', '"end" must be after "start".')
    }
    if (!commitment.days.length) throw new HttpError(400, 'invalid_request', 'Pick at least one weekday.')
    updated = commitment
    return s
  })
  res.json({ commitment: updated })
})

api.delete('/commitments/:id', (req, res) => {
  writeState((s) => {
    const index = s.commitments.findIndex((c) => c.id === req.params.id)
    if (index === -1) throw new HttpError(404, 'not_found', 'Commitment not found.')
    s.commitments.splice(index, 1)
    return s
  })
  res.status(204).end()
})

/* --------------------------- Scheduling --------------------------- */

api.post('/planner/schedule', (req, res) => {
  const date = isoDate(req.body?.date, 'date', { required: true })
  const state = readState()
  // Sample commitments are generated on the client and never persisted; when
  // the user still has sample rows on screen, the planner respects them too.
  const visibleSamples = Array.isArray(req.body?.sampleCommitments) ? req.body.sampleCommitments : []
  const sampleCommitments = visibleSamples
    .filter((c) => c && typeof c === 'object' && typeof c.id === 'string' && c.id.startsWith('sample-commitment-'))
    .slice(0, 10)
    .map((c) => ({
      id: c.id,
      title: String(c.title ?? 'Commitment').slice(0, 80),
      days: Array.isArray(c.days) ? c.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : [],
      start: /^\d{2}:\d{2}$/.test(c.start) ? c.start : '08:00',
      end: /^\d{2}:\d{2}$/.test(c.end) ? c.end : '09:00',
      kind: String(c.kind ?? 'fixed').slice(0, 30),
    }))
    .filter((c) => timeToMinutes(c.end) > timeToMinutes(c.start))
  const { updates, placed, unscheduled } = buildDraftSchedule({
    tasks: state.tasks,
    commitments: [...state.commitments, ...sampleCommitments],
    date,
    dayStart: state.settings.dayStart,
    dayEnd: state.settings.dayEnd,
  })
  const now = new Date().toISOString()
  writeState((s) => {
    for (const task of s.tasks) {
      if (updates.has(task.id)) {
        task.start = updates.get(task.id)
        task.updatedAt = now
      }
    }
    return s
  })
  res.json({
    date,
    method: 'rule-based',
    placed,
    unscheduled,
    tasks: readState().tasks.filter((t) => t.date === date),
  })
})

/* ---------------------------- French ------------------------------ */

api.post('/french/lessons/:lessonId/complete', (req, res) => {
  const lessonId = text(req.params.lessonId, 'lessonId', { required: true, max: 80 })
  const score = int(req.body?.score, 'score', { min: 0, max: 100, fallback: null })
  const category = text(req.body?.category, 'category', { max: 30 })
  const minutes = int(req.body?.minutes, 'minutes', { min: 1, max: 180, fallback: 10 })
  const state = writeState((s) => {
    s.french.completedLessons[lessonId] = {
      completedAt: new Date().toISOString(),
      score,
      category: category || null,
    }
    s.french.practiceLog.push({
      id: randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      lessonId,
      category: category || 'general',
      minutes,
    })
    s.french.practiceLog = s.french.practiceLog.slice(-500)
    return s
  })
  res.json({ french: state.french })
})

api.post('/french/practice', (req, res) => {
  const category = oneOf(req.body?.category, 'category', ['speaking', 'vocabulary', 'grammar', 'writing', 'listening'], 'vocabulary')
  const minutes = int(req.body?.minutes, 'minutes', { min: 1, max: 180, fallback: 10 })
  const state = writeState((s) => {
    s.french.practiceLog.push({
      id: randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      lessonId: null,
      category,
      minutes,
    })
    s.french.practiceLog = s.french.practiceLog.slice(-500)
    return s
  })
  res.json({ french: state.french })
})

/* ---------------------------- Fitness ----------------------------- */

api.post('/fitness/workouts/:workoutId/completion', (req, res) => {
  const workoutId = text(req.params.workoutId, 'workoutId', { required: true, max: 80 })
  const weekStart = isoDate(req.body?.weekStart, 'weekStart', { required: true })
  const completed = typeof req.body?.completed === 'boolean' ? req.body.completed : true
  const minutes = int(req.body?.minutes, 'minutes', { min: 1, max: 300, fallback: 20 })
  const key = `${weekStart}:${workoutId}`
  const state = writeState((s) => {
    if (completed) {
      s.fitness.completions[key] = {
        workoutId,
        weekStart,
        minutes,
        completedAt: new Date().toISOString(),
      }
    } else {
      delete s.fitness.completions[key]
    }
    return s
  })
  res.json({ fitness: state.fitness })
})

/* --------------------------- Assistant ---------------------------- */

const assistantKey = process.env.OPENAI_API_KEY
const assistantModel = process.env.OPENAI_MODEL || 'gpt-4o-mini'

function buildSystemPrompt(state) {
  const today = new Date().toISOString().slice(0, 10)
  const todaysTasks = state.tasks
    .filter((t) => t.date === today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((t) => `${t.start} ${t.title} (${t.durationMin}m, ${t.priority}, ${t.completed ? 'done' : 'open'})`)
  const commitments = state.commitments.map((c) => `${c.title}: ${c.start}-${c.end}`)
  return [
    'You are PACE Assistant, the in-app guide inside the PACE personal productivity platform.',
    'Be concise, encouraging and practical. Never shame the user for missed tasks.',
    "You can see the user's saved data below; never invent tasks or progress that is not listed.",
    `Today is ${today}.`,
    `User name: ${state.profile.name}. Goal: ${state.profile.goal}`,
    `Today's saved tasks: ${todaysTasks.length ? todaysTasks.join('; ') : 'none yet'}.`,
    `Fixed commitments: ${commitments.length ? commitments.join('; ') : 'none saved'}.`,
    `French lessons completed: ${Object.keys(state.french.completedLessons).length}.`,
    `Workout sessions logged: ${Object.keys(state.fitness.completions).length}.`,
  ].join('\n')
}

api.get('/assistant/status', (_req, res) => {
  res.json({
    configured: Boolean(assistantKey),
    provider: 'OpenAI',
    model: assistantModel,
    missing: assistantKey ? null : ['OPENAI_API_KEY'],
  })
})

api.post('/assistant/chat', async (req, res, next) => {
  try {
    if (!assistantKey) {
      res.status(503).json({
        error: 'assistant_not_configured',
        message:
          'The assistant is not connected yet. Add OPENAI_API_KEY in Settings → Environment variables, then redeploy to enable live replies.',
      })
      return
    }
    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : []
    const messages = rawMessages
      .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 2000) }))
    if (!messages.length || messages[messages.length - 1].role !== 'user') {
      throw new HttpError(400, 'invalid_request', 'Send at least one user message.')
    }
    const state = readState()
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${assistantKey}`,
      },
      body: JSON.stringify({
        model: assistantModel,
        temperature: 0.4,
        max_tokens: 500,
        messages: [{ role: 'system', content: buildSystemPrompt(state) }, ...messages],
      }),
      signal: AbortSignal.timeout(30000),
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      console.warn('[pace] assistant provider error', response.status, detail.slice(0, 300))
      res.status(502).json({
        error: 'assistant_upstream_error',
        message: `The AI provider rejected the request (HTTP ${response.status}). Check the API key and billing on your provider account.`,
      })
      return
    }
    const data = await response.json()
    const reply = data?.choices?.[0]?.message?.content?.trim()
    if (!reply) {
      res.status(502).json({ error: 'assistant_empty_reply', message: 'The AI provider returned an empty reply.' })
      return
    }
    res.json({ reply, model: assistantModel })
  } catch (error) {
    next(error)
  }
})

app.use('/api', api)

/* ------------------------------------------------------------------ */
/* Static client + SPA fallback                                        */
/* ------------------------------------------------------------------ */

if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
          res.setHeader('Cache-Control', 'no-cache')
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        }
      },
    }),
  )
}

app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
  if (path.extname(req.path)) return next()
  const indexFile = path.join(distDir, 'index.html')
  if (!fs.existsSync(indexFile)) {
    return res
      .status(503)
      .send('PACE client bundle not built yet. Run "npm run build" (or "npm run dev" for local development).')
  }
  res.sendFile(indexFile)
})

app.use((req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Resource not found.' })
})

// eslint-disable-next-line no-unused-vars
app.use((error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.code, message: error.message })
    return
  }
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'invalid_json', message: 'Request body must be valid JSON.' })
    return
  }
  console.error('[pace] unexpected error', error)
  res.status(500).json({ error: 'server_error', message: 'Something went wrong on the server.' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[pace] server listening on http://0.0.0.0:${PORT}`)
})
