import { CalEvent, DayItem, Habit, HabitLog, Tag, ManualLog, AppSettings } from './types'
import { DEFAULT_TAGS, DEFAULT_SETTINGS } from './defaults'

function get<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function set<T>(key: string, value: T) {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// Events
export const getEvents = (): CalEvent[] => get('mycal_events', [])
export const saveEvents = (events: CalEvent[]) => set('mycal_events', events)

export const addEvent = (event: CalEvent) => saveEvents([...getEvents(), event])
export const updateEvent = (event: CalEvent) =>
  saveEvents(getEvents().map(e => (e.id === event.id ? event : e)))
export const deleteEvent = (id: string) =>
  saveEvents(getEvents().filter(e => e.id !== id))
export const getEventsForDate = (date: string): CalEvent[] =>
  getEvents().filter(e => e.date === date)

// Day Items
export const getDayItems = (): DayItem[] => get('mycal_dayitems', [])
export const saveDayItems = (items: DayItem[]) => set('mycal_dayitems', items)

export const addDayItem = (item: DayItem) => saveDayItems([...getDayItems(), item])
export const updateDayItem = (item: DayItem) =>
  saveDayItems(getDayItems().map(i => (i.id === item.id ? item : i)))
export const deleteDayItem = (id: string) =>
  saveDayItems(getDayItems().filter(i => i.id !== id))
export const getDayItemsForDate = (date: string): DayItem[] =>
  getDayItems().filter(i => i.date === date)

// Habits
export const getHabits = (): Habit[] => get('mycal_habits', [])
export const saveHabits = (habits: Habit[]) => set('mycal_habits', habits)

export const addHabit = (habit: Habit) => saveHabits([...getHabits(), habit])
export const updateHabit = (habit: Habit) =>
  saveHabits(getHabits().map(h => (h.id === habit.id ? habit : h)))
export const deleteHabit = (id: string) =>
  saveHabits(getHabits().filter(h => h.id !== id))

// Habit Logs
export const getHabitLogs = (): HabitLog[] => get('mycal_habitlogs', [])
export const saveHabitLogs = (logs: HabitLog[]) => set('mycal_habitlogs', logs)

export const getHabitLogsForDate = (date: string): HabitLog[] =>
  getHabitLogs().filter(l => l.date === date)

export const upsertHabitLog = (log: HabitLog) => {
  const logs = getHabitLogs()
  const idx = logs.findIndex(l => l.habitId === log.habitId && l.date === log.date)
  if (idx >= 0) {
    logs[idx] = log
    saveHabitLogs(logs)
  } else {
    saveHabitLogs([...logs, log])
  }
}

// Tags
export const getTags = (): Tag[] => get('mycal_tags', DEFAULT_TAGS)
export const saveTags = (tags: Tag[]) => set('mycal_tags', tags)
export const updateTag = (tag: Tag) =>
  saveTags(getTags().map(t => (t.id === tag.id ? tag : t)))

// Manual Logs
export const getManualLogs = (): ManualLog[] => get('mycal_manuallogs', [])
export const saveManualLogs = (logs: ManualLog[]) => set('mycal_manuallogs', logs)
export const addManualLog = (log: ManualLog) => saveManualLogs([...getManualLogs(), log])
export const deleteManualLog = (id: string) =>
  saveManualLogs(getManualLogs().filter(l => l.id !== id))
export const getManualLogsForDate = (date: string): ManualLog[] =>
  getManualLogs().filter(l => l.date === date)

// Settings
export const getSettings = (): AppSettings => get('mycal_settings', DEFAULT_SETTINGS)
export const saveSettings = (settings: AppSettings) => set('mycal_settings', settings)

// Pin
export const getPinSet = (): boolean => {
  const s = getSettings()
  return s.pin.length === 4
}
export const checkPin = (pin: string): boolean => getSettings().pin === pin
