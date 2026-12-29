import {
  Dumbbell,
  Languages,
  LayoutDashboard,
  MessageSquareText,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  shortLabel: string
  icon: LucideIcon
  description: string
}

export const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    shortLabel: 'Home',
    icon: LayoutDashboard,
    description: 'Your day at a glance',
  },
  {
    to: '/planner',
    label: 'AI Planner',
    shortLabel: 'Planner',
    icon: Sparkles,
    description: 'Plan and reschedule your tasks',
  },
  {
    to: '/french',
    label: 'French Academy',
    shortLabel: 'French',
    icon: Languages,
    description: 'Speaking, vocabulary, grammar, writing, listening',
  },
  {
    to: '/fitness',
    label: 'Fitness',
    shortLabel: 'Fitness',
    icon: Dumbbell,
    description: 'Home workouts that fit your week',
  },
  {
    to: '/assistant',
    label: 'PACE Assistant',
    shortLabel: 'Assistant',
    icon: MessageSquareText,
    description: 'Ask about your day, plan and progress',
  },
  {
    to: '/progress',
    label: 'Progress Centre',
    shortLabel: 'Progress',
    icon: TrendingUp,
    description: 'Weekly trends and milestones',
  },
]
