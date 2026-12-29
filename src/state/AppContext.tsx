import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError } from '@/lib/api'
import type { AssistantStatus, Commitment, PaceState, Task, TaskDraft } from '@/lib/types'
import { dayOfWeek, fromISO, timeToMinutes, toISO } from '@/lib/dates'
import { sampleCommitments, sampleTasksForDate } from '@/data/sample'
import { useToast } from '@/components/ui/Toast'

export interface AutoScheduleResult {
  date: string
  method: string
  placed: { id: string; title: string; start: string; durationMin: number }[]
  unscheduled: { id: string; title: string; reason: string }[]
  tasks: Task[]
}

export type CommitmentDraft = Omit<Commitment, 'id' | 'createdAt' | 'updatedAt'>

interface AppContextValue {
  state: PaceState | null
  loading: boolean
  error: string | null
  todayISO: string
  reload: () => Promise<void>
  saveTask: (draft: TaskDraft, id?: string) => Promise<boolean>
  toggleTask: (task: Task) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  autoSchedule: (date: string) => Promise<AutoScheduleResult | null>
  saveCommitment: (draft: CommitmentDraft, id?: string) => Promise<boolean>
  deleteCommitment: (id: string) => Promise<void>
  completeLesson: (payload: { lessonId: string; category: string; score?: number | null; minutes?: number }) => Promise<void>
  logPractice: (category: string, minutes: number) => Promise<void>
  setWorkout: (payload: { workoutId: string; weekStart: string; completed: boolean; minutes?: number }) => Promise<void>
  updateProfile: (patch: { name?: string; goal?: string }) => Promise<void>
  updateSettings: (patch: Partial<PaceState['settings']>) => Promise<void>
  resetData: () => Promise<void>
  assistant: AssistantStatus | null
  assistantChecked: boolean
  refreshAssistant: () => Promise<void>
  /** Visible sample rows for a date (empty when the user hides sample data). */
  sampleTasksFor: (iso: string) => Task[]
  /** Saved + visible sample commitments that apply on the given weekday. */
  commitmentsFor: (iso: string) => Commitment[]
  /** Saved commitments hidden behind sample rows, only when sample mode is on. */
  visibleSampleCommitments: () => Commitment[]
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const { push } = useToast()
  const [state, setState] = useState<PaceState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [assistant, setAssistant] = useState<AssistantStatus | null>(null)
  const [assistantChecked, setAssistantChecked] = useState(false)

  const reportError = useCallback(
    (err: unknown, fallback: string) => {
      push(err instanceof ApiError ? err.message : fallback, 'error')
    },
    [push],
  )

  const reload = useCallback(async () => {
    try {
      const next = await api.getState()
      setState(next)
      setError(null)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the PACE server. Check that it is running, then try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshAssistant = useCallback(async () => {
    try {
      setAssistant(await api.assistantStatus())
    } catch {
      setAssistant(null)
    } finally {
      setAssistantChecked(true)
    }
  }, [])

  useEffect(() => {
    void reload()
    void refreshAssistant()
  }, [reload, refreshAssistant])

  const saveTask = useCallback(
    async (draft: TaskDraft, id?: string) => {
      try {
        if (id) {
          const { task } = await api.updateTask(id, draft)
          setState((current) => (current ? { ...current, tasks: current.tasks.map((t) => (t.id === id ? task : t)) } : current))
        } else {
          const { task } = await api.createTask(draft)
          setState((current) => (current ? { ...current, tasks: [...current.tasks, task] } : current))
        }
        return true
      } catch (err) {
        reportError(err, 'Could not save the task.')
        return false
      }
    },
    [reportError],
  )

  const toggleTask = useCallback(
    async (task: Task) => {
      try {
        const { task: updated } = await api.updateTask(task.id, { completed: !task.completed })
        setState((current) =>
          current ? { ...current, tasks: current.tasks.map((t) => (t.id === task.id ? updated : t)) } : current,
        )
      } catch (err) {
        reportError(err, 'Could not update the task.')
      }
    },
    [reportError],
  )

  const deleteTask = useCallback(
    async (id: string) => {
      try {
        await api.deleteTask(id)
        setState((current) => (current ? { ...current, tasks: current.tasks.filter((t) => t.id !== id) } : current))
      } catch (err) {
        reportError(err, 'Could not delete the task.')
      }
    },
    [reportError],
  )

  const visibleSampleCommitments = useCallback(() => {
    return state?.settings.showSampleData === false ? [] : sampleCommitments()
  }, [state])

  const autoSchedule = useCallback(
    async (date: string) => {
      try {
        const result = await api.autoSchedule(date, visibleSampleCommitments())
        setState((current) =>
          current
            ? { ...current, tasks: [...current.tasks.filter((t) => t.date !== date), ...result.tasks] }
            : current,
        )
        return result
      } catch (err) {
        reportError(err, 'Could not build a draft schedule.')
        return null
      }
    },
    [reportError, visibleSampleCommitments],
  )

  const saveCommitment = useCallback(
    async (draft: CommitmentDraft, id?: string) => {
      try {
        if (id) {
          const { commitment } = await api.updateCommitment(id, draft)
          setState((current) =>
            current ? { ...current, commitments: current.commitments.map((c) => (c.id === id ? commitment : c)) } : current,
          )
        } else {
          const { commitment } = await api.createCommitment(draft)
          setState((current) => (current ? { ...current, commitments: [...current.commitments, commitment] } : current))
        }
        return true
      } catch (err) {
        reportError(err, 'Could not save the commitment.')
        return false
      }
    },
    [reportError],
  )

  const deleteCommitment = useCallback(
    async (id: string) => {
      try {
        await api.deleteCommitment(id)
        setState((current) => (current ? { ...current, commitments: current.commitments.filter((c) => c.id !== id) } : current))
      } catch (err) {
        reportError(err, 'Could not delete the commitment.')
      }
    },
    [reportError],
  )

  const completeLesson = useCallback(
    async (payload: { lessonId: string; category: string; score?: number | null; minutes?: number }) => {
      try {
        const { french } = await api.completeLesson(payload)
        setState((current) => (current ? { ...current, french } : current))
      } catch (err) {
        reportError(err, 'Could not save your lesson progress.')
      }
    },
    [reportError],
  )

  const logPractice = useCallback(
    async (category: string, minutes: number) => {
      try {
        const { french } = await api.logPractice({ category, minutes })
        setState((current) => (current ? { ...current, french } : current))
      } catch (err) {
        reportError(err, 'Could not log your practice.')
      }
    },
    [reportError],
  )

  const setWorkout = useCallback(
    async (payload: { workoutId: string; weekStart: string; completed: boolean; minutes?: number }) => {
      try {
        const { fitness } = await api.setWorkoutCompletion(payload)
        setState((current) => (current ? { ...current, fitness } : current))
      } catch (err) {
        reportError(err, 'Could not update your workout log.')
      }
    },
    [reportError],
  )

  const updateProfile = useCallback(
    async (patch: { name?: string; goal?: string }) => {
      try {
        const { profile } = await api.updateProfile(patch)
        setState((current) => (current ? { ...current, profile } : current))
      } catch (err) {
        reportError(err, 'Could not update your profile.')
      }
    },
    [reportError],
  )

  const updateSettings = useCallback(
    async (patch: Partial<PaceState['settings']>) => {
      try {
        const { settings } = await api.updateSettings(patch)
        setState((current) => (current ? { ...current, settings } : current))
      } catch (err) {
        reportError(err, 'Could not update your settings.')
      }
    },
    [reportError],
  )

  const resetData = useCallback(async () => {
    try {
      const next = await api.resetState()
      setState(next)
      push('Saved data cleared. Sample data is shown again.', 'info')
    } catch (err) {
      reportError(err, 'Could not reset your saved data.')
    }
  }, [push, reportError])

  const todayISO = toISO(new Date())

  const sampleTasksFor = useCallback(
    (iso: string) => (state?.settings.showSampleData === false ? [] : sampleTasksForDate(iso, todayISO)),
    [state?.settings.showSampleData, todayISO],
  )

  const commitmentsFor = useCallback(
    (iso: string) => {
      const weekday = dayOfWeek(fromISO(iso))
      const saved = state?.commitments ?? []
      const samples = visibleSampleCommitments()
      return [...saved, ...samples]
        .filter((c) => c.days.includes(weekday))
        .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start))
    },
    [state?.commitments, visibleSampleCommitments],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      loading,
      error,
      todayISO,
      reload,
      saveTask,
      toggleTask,
      deleteTask,
      autoSchedule,
      saveCommitment,
      deleteCommitment,
      completeLesson,
      logPractice,
      setWorkout,
      updateProfile,
      updateSettings,
      resetData,
      assistant,
      assistantChecked,
      refreshAssistant,
      sampleTasksFor,
      commitmentsFor,
      visibleSampleCommitments,
    }),
    [
      state,
      loading,
      error,
      todayISO,
      reload,
      saveTask,
      toggleTask,
      deleteTask,
      autoSchedule,
      saveCommitment,
      deleteCommitment,
      completeLesson,
      logPractice,
      setWorkout,
      updateProfile,
      updateSettings,
      resetData,
      assistant,
      assistantChecked,
      refreshAssistant,
      sampleTasksFor,
      commitmentsFor,
      visibleSampleCommitments,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
