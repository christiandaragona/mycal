'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  CalEvent, DayItem, Habit, HabitLog, Tag, ManualLog, AppSettings
} from './types'
import * as S from './storage'

interface StoreCtx {
  events: CalEvent[]
  dayItems: DayItem[]
  habits: Habit[]
  habitLogs: HabitLog[]
  tags: Tag[]
  manualLogs: ManualLog[]
  settings: AppSettings

  addEvent: (e: CalEvent) => void
  updateEvent: (e: CalEvent) => void
  deleteEvent: (id: string) => void

  addDayItem: (i: DayItem) => void
  updateDayItem: (i: DayItem) => void
  deleteDayItem: (id: string) => void

  addHabit: (h: Habit) => void
  updateHabit: (h: Habit) => void
  deleteHabit: (id: string) => void

  upsertHabitLog: (l: HabitLog) => void

  updateTag: (t: Tag) => void

  addManualLog: (l: ManualLog) => void
  deleteManualLog: (id: string) => void

  updateSettings: (s: AppSettings) => void
  reload: () => void
}

const Ctx = createContext<StoreCtx | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<CalEvent[]>([])
  const [dayItems, setDayItems] = useState<DayItem[]>([])
  const [habits, setHabits] = useState<Habit[]>([])
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [manualLogs, setManualLogs] = useState<ManualLog[]>([])
  const [settings, setSettings] = useState<AppSettings>(S.getSettings())

  const reload = useCallback(() => {
    setEvents(S.getEvents())
    setDayItems(S.getDayItems())
    setHabits(S.getHabits())
    setHabitLogs(S.getHabitLogs())
    setTags(S.getTags())
    setManualLogs(S.getManualLogs())
    setSettings(S.getSettings())
  }, [])

  useEffect(() => { reload() }, [reload])

  const wrap = <T,>(storageFn: (v: T) => void, stateFn: React.Dispatch<React.SetStateAction<T[]>>, getFn: () => T[]) =>
    (val: T) => { storageFn(val); stateFn(getFn()) }

  return (
    <Ctx.Provider value={{
      events, dayItems, habits, habitLogs, tags, manualLogs, settings,
      addEvent: (e) => { S.addEvent(e); setEvents(S.getEvents()) },
      updateEvent: (e) => { S.updateEvent(e); setEvents(S.getEvents()) },
      deleteEvent: (id) => { S.deleteEvent(id); setEvents(S.getEvents()) },
      addDayItem: (i) => { S.addDayItem(i); setDayItems(S.getDayItems()) },
      updateDayItem: (i) => { S.updateDayItem(i); setDayItems(S.getDayItems()) },
      deleteDayItem: (id) => { S.deleteDayItem(id); setDayItems(S.getDayItems()) },
      addHabit: (h) => { S.addHabit(h); setHabits(S.getHabits()) },
      updateHabit: (h) => { S.updateHabit(h); setHabits(S.getHabits()) },
      deleteHabit: (id) => { S.deleteHabit(id); setHabits(S.getHabits()) },
      upsertHabitLog: (l) => { S.upsertHabitLog(l); setHabitLogs(S.getHabitLogs()) },
      updateTag: (t) => { S.updateTag(t); setTags(S.getTags()) },
      addManualLog: (l) => { S.addManualLog(l); setManualLogs(S.getManualLogs()) },
      deleteManualLog: (id) => { S.deleteManualLog(id); setManualLogs(S.getManualLogs()) },
      updateSettings: (s) => { S.saveSettings(s); setSettings(s) },
      reload,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be inside StoreProvider')
  return ctx
}
