'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { formatDate, todayStr, shouldShowHabitOnDate, uid } from '@/lib/utils'
import EventCard from '../EventCard'
import DayItemCard from '../DayItemCard'
import HabitRow from '../HabitRow'
import AddEventModal from '../modals/AddEventModal'
import AddDayItemModal from '../modals/AddDayItemModal'
import { Plus, X } from 'lucide-react'

export default function TodayView() {
  const { events, dayItems, habits, habitLogs, tags, upsertHabitLog, manualLogs, addManualLog, deleteManualLog } = useStore()
  const today = todayStr()

  const todayEvents = events
    .filter(e => e.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  const todayItems = dayItems.filter(i => i.date === today)
  const todayHabits = habits.filter(h => shouldShowHabitOnDate(h.frequency, h.customDays, today))
  const todayLogs = manualLogs.filter(l => l.date === today)

  const [showAddEvent, setShowAddEvent] = useState(false)
  const [showAddItem, setShowAddItem] = useState(false)
  const [editingEventId, setEditingEventId] = useState<string | null>(null)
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
    <div style={{ padding: '24px 24px', maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div className="section-label" style={{ marginBottom: 6 }}>TODAY</div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>{formatDate(today)}</div>
      </div>

      {/* Life Items */}
      <Section title="Life Items" onAdd={() => setShowAddItem(true)}>
        {todayItems.length === 0
          ? <Empty text="No items — tap + to add a bill, payday, errand..." />
          : todayItems.map(item => <DayItemCard key={item.id} item={item} tagColor={getTagColor(item.tagId)} />)}
      </Section>

      {/* Events */}
      <Section title="Events" onAdd={() => setShowAddEvent(true)}>
        {todayEvents.length === 0
          ? <Empty text="No events scheduled — tap + to add one" />
          : todayEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              tagColor={getTagColor(event.tagId)}
              onEdit={() => setEditingEventId(event.id)}
            />
          ))}
      </Section>

      {/* Habits */}
      <Section title="Habits">
        {todayHabits.length === 0
          ? <Empty text="No habits for today" />
          : todayHabits.map(habit => {
            const log = habitLogs.find(l => l.habitId === habit.id && l.date === today)
            return <HabitRow key={habit.id} habit={habit} log={log} date={today} onUpdate={upsertHabitLog} />
          })}
      </Section>

      {/* What I Did Today */}
      <Section title="What I Did Today" onAdd={() => setAddingLog(true)}>
        {todayLogs.map(log => (
          <div key={log.id} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 14px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderLeft: '3px solid #0aefff',
            borderRadius: 10,
            marginBottom: 6,
          }}>
            <span style={{ fontSize: 12, flex: 1, color: 'var(--text)' }}>{log.text}</span>
            <button className="btn-icon" onClick={() => deleteManualLog(log.id)}>
              <X size={13} strokeWidth={1.5} />
            </button>
          </div>
        ))}
        {addingLog && (
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <input
              autoFocus
              value={newLogText}
              onChange={e => setNewLogText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddLog(); if (e.key === 'Escape') setAddingLog(false) }}
              placeholder="What did you accomplish?"
            />
            <button className="btn-primary" onClick={handleAddLog}>Add</button>
            <button className="btn-ghost" onClick={() => setAddingLog(false)}>Cancel</button>
          </div>
        )}
        {todayLogs.length === 0 && !addingLog && <Empty text="Log something you did today" />}
      </Section>

      {showAddEvent && <AddEventModal defaultDate={today} onClose={() => setShowAddEvent(false)} />}
      {editingEventId && (
        <AddEventModal defaultDate={today} onClose={() => setEditingEventId(null)} editId={editingEventId} />
      )}
      {showAddItem && <AddDayItemModal defaultDate={today} onClose={() => setShowAddItem(false)} />}
    </div>
  )
}

function Section({ title, onAdd, children }: { title: string; onAdd?: () => void; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span className="section-label">{title}</span>
        {onAdd && (
          <button
            onClick={onAdd}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 24,
              height: 24,
              borderRadius: '50%',
              border: '1px solid var(--primary)',
              background: 'transparent',
              color: 'var(--primary)',
              cursor: 'pointer',
              transition: 'all 0.12s',
            }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'var(--primary)'; el.style.color = '#fff' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.color = 'var(--primary)' }}
          >
            <Plus size={13} strokeWidth={2} />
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
      fontSize: 11,
      border: '1px dashed var(--border)',
      borderRadius: 10,
      textAlign: 'center',
      letterSpacing: 0.3,
    }}>
      {text}
    </div>
  )
}
