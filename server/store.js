import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = process.env.PACE_DATA_DIR || path.join(process.cwd(), '.data')
const DATA_FILE = process.env.PACE_DATA_FILE || path.join(DATA_DIR, 'pace.json')

/**
 * Single local profile for Phase 1. The shape is already namespaced by
 * `profileId` so a real auth layer (per-user documents/rows) can slot in
 * without changing the client contract.
 */
export const DEFAULT_PROFILE_ID = 'local'

export function defaultState() {
  return {
    version: 1,
    profileId: DEFAULT_PROFILE_ID,
    profile: {
      name: 'Alex',
      goal: 'Balance study, French and fitness without burning out.',
      avatarInitials: null,
    },
    settings: {
      showSampleData: true,
      dayStart: '07:30',
      dayEnd: '22:30',
      weekStartsOn: 'mon',
      focusTargetMinutes: 180,
    },
    tasks: [],
    commitments: [],
    french: {
      completedLessons: {},
      practiceLog: [],
      targetMinutesPerDay: 20,
    },
    fitness: {
      completions: {},
      history: [],
      weeklyTarget: 4,
    },
    updatedAt: new Date().toISOString(),
  }
}

let cache = null

function normaliseState(raw) {
  const base = defaultState()
  if (!raw || typeof raw !== 'object') return base
  return {
    ...base,
    ...raw,
    profile: { ...base.profile, ...(raw.profile || {}) },
    settings: { ...base.settings, ...(raw.settings || {}) },
    french: { ...base.french, ...(raw.french || {}) },
    fitness: { ...base.fitness, ...(raw.fitness || {}) },
    tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
    commitments: Array.isArray(raw.commitments) ? raw.commitments : [],
  }
}

export function loadState() {
  if (cache) return cache
  try {
    const text = fs.readFileSync(DATA_FILE, 'utf8')
    cache = normaliseState(JSON.parse(text))
  } catch {
    cache = defaultState()
  }
  return cache
}

function persist(state) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    const tmp = `${DATA_FILE}.${process.pid}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8')
    fs.renameSync(tmp, DATA_FILE)
  } catch (error) {
    // A read-only filesystem should not take the API down; state stays in memory
    // for the lifetime of the process and the limitation is logged.
    console.warn('[pace] could not persist state file:', error.message)
  }
}

export function readState() {
  return loadState()
}

export function writeState(mutator) {
  const state = loadState()
  const result = mutator(state)
  state.updatedAt = new Date().toISOString()
  cache = state
  persist(state)
  return result
}

export function resetState() {
  cache = defaultState()
  persist(cache)
  return cache
}
