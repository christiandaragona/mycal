import { Tag, AppSettings } from './types'

export const DEFAULT_TAGS: Tag[] = [
  { id: 'bills', name: 'Bills Due', color: '#ff0000' },
  { id: 'payday', name: 'Pay Days', color: '#ffd300' },
  { id: 'workday', name: 'Work Day', color: '#147df5' },
  { id: 'vacation', name: 'Vacation / Day Off', color: '#0aff99' },
  { id: 'errands', name: 'Errands', color: '#ff8700' },
  { id: 'personal', name: 'Personal', color: '#be0aff' },
  { id: 'general', name: 'General Event', color: '#580aff' },
  { id: 'completed', name: 'Completed', color: '#0aefff' },
  { id: 'custom1', name: 'Custom 1', color: '#deff0a' },
  { id: 'custom2', name: 'Custom 2', color: '#a1ff0a' },
]

export const DEFAULT_SETTINGS: AppSettings = {
  pin: '',
  darkMode: false,
  defaultNotifications: [60, 30, 15, 5],
  notificationsEnabled: false,
}
