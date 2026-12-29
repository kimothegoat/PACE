import type { Priority, TaskCategory } from './types'

export const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  high: { label: 'High', color: '#ef6b6b' },
  medium: { label: 'Medium', color: '#f2b34b' },
  low: { label: 'Low', color: '#8a94a6' },
}

export const CATEGORY_META: Record<TaskCategory, { label: string; color: string }> = {
  study: { label: 'Study', color: '#9d7bf5' },
  french: { label: 'French', color: '#3988f7' },
  fitness: { label: 'Fitness', color: '#38c793' },
  work: { label: 'Work', color: '#f2b34b' },
  personal: { label: 'Personal', color: '#38b8c7' },
  relax: { label: 'Relax', color: '#e07aa6' },
}

export const TASK_CATEGORIES: TaskCategory[] = ['study', 'french', 'fitness', 'work', 'personal', 'relax']

export const PRIORITIES: Priority[] = ['high', 'medium', 'low']

export const COMMITMENT_KINDS = ['school', 'work', 'personal', 'other'] as const
