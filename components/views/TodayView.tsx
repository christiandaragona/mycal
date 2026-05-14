'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { formatDate, todayStr, formatTime, shouldShowHabitOnDate, uid } from '@/lib/utils'
import EventCard from '../EventCard'
import DayItemCard from '../DayItemCard'
import HabitRow from '../HabitRow'
import AddEventModal from '../modals/AddEventModal'
import AddDayItemModal from '../modals/AddDayItemModal'

export default function TodayView() {
  const { events, dayItems, habits, habitLogs, tags, upsertHabitLog, manualLogs, addManualLog, deleteManualLog } = useStore()
  const today = todayStr()

  const todayEvents = events
    .filter(e => e.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  const todayItems = dayItems.filter(i => i.date === today)
  const todayHabits = habits.filter(h => shouldShowHabitOnDate(h.frequency, h.customDays, today))
  const todayManualLogs = manualLogs.filter(l => l.date === today)

  const [showAddEvent, setShowAddEvent] = useState(false)
  const [showAddItem, setShowAddItem] = useState(false)
  const [editingEvent, setEditingEvent] = useState<string | null>(null)
  const [newLogText, setNewLogText] = useState('')
  const [addingLog, setAddingLog] = useState(false)

  const getTagColor = (tagId: string) => tags.find(t => t.id === tagId)?.color ?? '#555'

  const handleAddLog = () => {
    if (!newLogText.trim()) return
    addManualLog({ id: uid(), date: today, text: newLogText.trim(), createdAt: new Date().toISOString() })
    setNewLogText('')
    setAddingLog(false)
  }

  return (
    <div style={{ padding: '20px 20px', maxWidth: 720, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 4 }}>
          TODAY
        </div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>{formatDate(today)}</div>
      </div>

      {/* Day Tags / Life Items */}
      <Section
        title="Life Items"
        onAdd={() => setShowAddItem(true)}
      >
        {todayItems.length === 0 ? (
          <Empty text="No items for today" />
        ) : (
          todayItems.map(item => (
            <DayItemCard key={item.id} item={item} tagColor={getTagColor(item.tagId)} />
          ))
        )}
      </Section>

      {/* Events */}
      <Section
        title="Events"
        onAdd={() => setShowAddEvent(true)}
      >
        {todayEvents.length === 0 ? (
          <Empty text="No events scheduled" />
        ) : (
          todayEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              tagColor={getTagColor(event.tagId)}
              onEdit={() => setEditingEvent(event.id)}
            />
          ))
        )}
      </Section>

      {/* Habits */}
      <Section title="Habits">
        {todayHabits.length === 0 ? (
          <Empty text="No habits scheduled for today" />
        ) : (
          todayHabits.map(habit => {
            const log = habitLogs.find(l => l.habitId === habit.id && l.date === today)
            return (
              <HabitRow
                key={habit.id}
                habit={habit}
                log={log}
                date={today}
                onUpdate={upsertHabitLog}
              />
            )
          })
        )}
      </Section>

      {/* What I Did Today (manual logs) */}
      <Section title="What I Did Today" onAdd={() => setAddingLog(true)}>
        {todayManualLogs.map(log => (
          <div
            key={log.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              marginBottom: 6,
              gap: 12,
            }}
          >
            <span style={{ fontSize: 13, flex: 1 }}>— {log.text}</span>
            <button
              onClick={() => deleteManualLog(log.id)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16 }}
            >
              ✕
            </button>
          </div>
        ))}
        {addingLog && (
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <input
              autoFocus
              value={newLogText}
              onChange={e => setNewLogText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddLog(); if (e.key === 'Escape') setAddingLog(false) }}
              placeholder="What did you accomplish?"
              style={{ flex: 1 }}
            />
            <button className="btn-primary" onClick={handleAddLog}>Add</button>
            <button className="btn-ghost" onClick={() => setAddingLog(false)}>Cancel</button>
          </div>
        )}
        {todayManualLogs.length === 0 && !addingLog && <Empty text="Log something you did today" />}
      </Section>

      {showAddEvent && (
        <AddEventModal
          defaultDate={today}
          onClose={() => setShowAddEvent(false)}
          editId={editingEvent ?? undefined}
        />
      )}
      {editingEvent && !showAddEvent && (
        <AddEventModal
          defaultDate={today}
          onClose={() => setEditingEvent(null)}
          editId={editingEvent}
        />
      )}
      {showAddItem && (
        <AddDayItemModal
          defaultDate={today}
          onClose={() => setShowAddItem(false)}
        />
      )}
    </div>
  )
}

function Section({ title, onAdd, children }: { title: string; onAdd?: () => void; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, color: 'var(--text-muted)' }}>
          {title.toUpperCase()}
        </span>
        {onAdd && (
          <button
            onClick={onAdd}
            style={{
              background: '#072ac8',
              border: 'none',
              color: '#fff',
              borderRadius: '50%',
              width: 26,
              height: 26,
              fontSize: 18,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1,
            }}
          >
            +
          </button>
        )}
      </div>
      {children}
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return (
    <div style={{
      padding: '14px 16px',
      color: 'var(--text-muted)',
      fontSize: 12,
      border: '1px dashed var(--border)',
      borderRadius: 10,
      textAlign: 'center',
    }}>
      {text}
    </div>
  )
}
