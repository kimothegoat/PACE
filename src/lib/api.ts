import type { AssistantStatus, Commitment, PaceState, Task, TaskDraft } from './types'

export class ApiError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers || {}),
      },
    })
  } catch {
    throw new ApiError(0, 'network_error', 'PACE could not reach the server. Check your connection and try again.')
  }

  if (response.status === 204) return undefined as T

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      (payload && typeof payload.message === 'string' && payload.message) ||
      `Request failed with status ${response.status}.`
    const code = (payload && typeof payload.error === 'string' && payload.error) || 'request_failed'
    throw new ApiError(response.status, code, message)
  }
  return payload as T
}

export const api = {
  getState: () => request<PaceState>('/state'),
  resetState: () => request<PaceState>('/state/reset', { method: 'POST' }),

  updateProfile: (patch: { name?: string; goal?: string }) =>
    request<{ profile: PaceState['profile'] }>('/profile', { method: 'PATCH', body: JSON.stringify(patch) }),

  updateSettings: (patch: Partial<PaceState['settings']>) =>
    request<{ settings: PaceState['settings'] }>('/settings', { method: 'PATCH', body: JSON.stringify(patch) }),

  createTask: (draft: TaskDraft) =>
    request<{ task: Task }>('/tasks', { method: 'POST', body: JSON.stringify(draft) }),

  updateTask: (id: string, patch: Partial<TaskDraft> & { completed?: boolean }) =>
    request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) }),

  deleteTask: (id: string) => request<void>(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createCommitment: (draft: Omit<Commitment, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<{ commitment: Commitment }>('/commitments', { method: 'POST', body: JSON.stringify(draft) }),

  updateCommitment: (id: string, patch: Partial<Omit<Commitment, 'id' | 'createdAt' | 'updatedAt'>>) =>
    request<{ commitment: Commitment }>(`/commitments/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteCommitment: (id: string) =>
    request<void>(`/commitments/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  autoSchedule: (date: string, sampleCommitments: Commitment[] = []) =>
    request<{
      date: string
      method: string
      placed: { id: string; title: string; start: string; durationMin: number }[]
      unscheduled: { id: string; title: string; reason: string }[]
      tasks: Task[]
    }>('/planner/schedule', { method: 'POST', body: JSON.stringify({ date, sampleCommitments }) }),

  completeLesson: (payload: { lessonId: string; category: string; score?: number | null; minutes?: number }) =>
    request<{ french: PaceState['french'] }>(`/french/lessons/${encodeURIComponent(payload.lessonId)}/complete`, {
      method: 'POST',
      body: JSON.stringify({ category: payload.category, score: payload.score ?? null, minutes: payload.minutes ?? 10 }),
    }),

  logPractice: (payload: { category: string; minutes: number }) =>
    request<{ french: PaceState['french'] }>('/french/practice', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  setWorkoutCompletion: (payload: {
    workoutId: string
    weekStart: string
    completed: boolean
    minutes?: number
  }) =>
    request<{ fitness: PaceState['fitness'] }>(`/fitness/workouts/${encodeURIComponent(payload.workoutId)}/completion`, {
      method: 'POST',
      body: JSON.stringify({
        weekStart: payload.weekStart,
        completed: payload.completed,
        minutes: payload.minutes ?? 20,
      }),
    }),

  assistantStatus: () => request<AssistantStatus>('/assistant/status'),

  assistantChat: (messages: { role: 'user' | 'assistant'; content: string }[]) =>
    request<{ reply: string; model: string }>('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
    }),
}
