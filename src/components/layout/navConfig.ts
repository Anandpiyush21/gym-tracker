import { Dumbbell, Home, LineChart, ListChecks, User } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
  { to: '/workout', label: 'Workout', icon: Dumbbell, match: (p: string) => p.startsWith('/workout') },
  { to: '/exercises', label: 'Exercises', icon: ListChecks, match: (p: string) => p.startsWith('/exercises') },
  { to: '/progress', label: 'Progress', icon: LineChart, match: (p: string) => p.startsWith('/progress') },
  { to: '/settings', label: 'Profile', icon: User, match: (p: string) => p.startsWith('/settings') },
] as const
