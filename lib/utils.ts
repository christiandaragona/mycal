import { format, parseISO, isToday, isSameDay } from 'date-fns'

export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36)

export const todayStr = () => format(new Date(), 'yyyy-MM-dd')

export const formatDate = (dateStr: string) =>
  format(parseISO(dateStr), 'EEEE, MMMM d, yyyy')

export const formatTime = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`
}

export const dateIsToday = (dateStr: string) => isToday(parseISO(dateStr))

export const sameDay = (a: string, b: string) =>
  isSameDay(parseISO(a), parseISO(b))

export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export const minutesToTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

export const getDayOfWeek = (dateStr: string): number =>
  parseISO(dateStr).getDay()

export const shouldShowHabitOnDate = (
  frequency: string,
  customDays: number[],
  dateStr: string
): boolean => {
  const dow = getDayOfWeek(dateStr)
  if (frequency === 'daily') return true
  if (frequency === 'weekdays') return dow >= 1 && dow <= 5
  if (frequency === 'weekends') return dow === 0 || dow === 6
  if (frequency === 'custom') return customDays.includes(dow)
  return false
}
