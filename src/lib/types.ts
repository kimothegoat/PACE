export type Priority = 'high' | 'medium' | 'low'
export type TaskCategory = 'study' | 'french' | 'fitness' | 'work' | 'personal' | 'relax'

export interface Task {
  id: string
  title: string
  date: string
  start: string
  durationMin: number
  priority: Priority
  category: TaskCategory
  notes: string
  completed: boolean
  completedAt: string | null
  createdAt: string
  updatedAt: string
  /** True for built-in example data that is never saved to the account. */
  sample?: boolean
}

export interface Commitment {
  id: string
  title: string
  /** Weekdays using JS numbering: 0 = Sunday … 6 = Saturday. */
  days: number[]
  start: string
  end: string
  kind: string
  createdAt: string
  updatedAt: string
  sample?: boolean
}

export interface LessonCompletion {
  completedAt: string
  score: number | null
  category: string | null
}

export interface PracticeEntry {
  id: string
  date: string
  lessonId: string | null
  category: string
  minutes: number
}

export interface WorkoutCompletion {
  workoutId: string
  weekStart: string
  minutes: number
  completedAt: string
}

export interface PaceState {
  version: number
  profileId: string
  profile: { name: string; goal: string; avatarInitials: string | null }
  settings: {
    showSampleData: boolean
    dayStart: string
    dayEnd: string
    weekStartsOn: string
    focusTargetMinutes: number
  }
  tasks: Task[]
  commitments: Commitment[]
  french: {
    completedLessons: Record<string, LessonCompletion>
    practiceLog: PracticeEntry[]
    targetMinutesPerDay: number
  }
  fitness: {
    completions: Record<string, WorkoutCompletion>
    history: unknown[]
    weeklyTarget: number
  }
  updatedAt: string
}

export type TaskDraft = Pick<Task, 'title' | 'date' | 'start' | 'durationMin' | 'priority' | 'category'> & {
  notes?: string
}

export interface AssistantStatus {
  configured: boolean
  provider: string
  model: string
  missing: string[] | null
}
