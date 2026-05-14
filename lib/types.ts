export interface CalEvent {
  id: string
  title: string
  date: string // YYYY-MM-DD
  startTime: string // HH:MM
  endTime: string // HH:MM
  location: string
  tagId: string
  completed: boolean
  notifications: number[] // minutes before
  createdAt: string
}

export interface DayItem {
  id: string
  date: string // YYYY-MM-DD
  type: 'bill' | 'payday' | 'workday' | 'vacation' | 'errand' | 'custom'
  label: string
  amount?: number
  paid?: boolean
  tagId: string
  completed: boolean
}

export interface Habit {
  id: string
  name: string
  frequency: 'daily' | 'weekdays' | 'weekends' | 'custom'
  customDays: number[] // 0=Sun ... 6=Sat
  goalType: 'checkbox' | 'numeric'
  goalValue?: number
  goalUnit?: string
  streak: number
  createdAt: string
}

export interface HabitLog {
  id: string
  habitId: string
  date: string // YYYY-MM-DD
  completed: boolean
  value?: number
}

export interface Tag {
  id: string
  name: string
  color: string
}

export interface ManualLog {
  id: string
  date: string // YYYY-MM-DD
  text: string
  createdAt: string
}

export interface NotificationSchedule {
  eventId: string
  minutes: number
  scheduledAt: number // timestamp
}

export interface AppSettings {
  pin: string
  darkMode: boolean
  defaultNotifications: number[]
  notificationsEnabled: boolean
}
