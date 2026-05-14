'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { formatDate, todayStr, formatTime } from '@/lib/utils'
import { format, subDays, parseISO } from 'date-fns'
import { Check } from 'lucide-react'

export default function CompletedView() {
  const { events, dayItems, manualLogs, habitLogs, habits, tags } = useStore()
  const [selectedDate, setSelectedDate] = useState(todayStr())

  const getTagColor = (tagId: string) => tags.find(t => t.id === tagId)?.color ?? '#555'

  const completedEvents = events.filter(e => e.date === selectedDate && e.completed)
  const completedItems = dayItems.filter(i => i.date === selectedDate && (i.type === 'bill' ? i.paid : i.completed))
  const dayLogs = manualLogs.filter(l => l.date === selectedDate)
  const completedHabitLogs = habitLogs.filter(l => l.date === selectedDate && l.completed)

  const recentDays = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'))
  const total = completedEvents.length + completedItems.length + completedHabitLogs.length + dayLogs.length

  return (
    <div style={{ padding: '24px 24px', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <div className="section-label" style={{ marginBottom: 6 }}>COMPLETED</div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>Daily Log</div>
      </div>

      {/* Date selector */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 24, paddingBottom: 4 }}>
        {recentDays.map(d => {
          const isSelected = d === selectedDate
          const isToday = d === todayStr()
          return (
            <button key={d} onClick={() => setSelectedDate(d)} style={{
              flexShrink: 0,
              padding: '7px 12px',
              borderRadius: 7,
              border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
              background: isSelected ? 'rgba(7,42,200,0.08)' : 'transparent',
              color: isSelected ? 'var(--primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 11,
              fontWeight: isSelected ? 700 : 400,
              transition: 'all 0.12s',
            }}>
              {isToday ? 'Today' : format(parseISO(d), 'EEE M/d')}
            </button>
          )
        })}
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          style={{ flexShrink: 0, fontSize: 11, padding: '6px 10px', width: 'auto' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(selectedDate)}</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 20, padding: '3px 10px' }}>
          {total} completed
        </span>
      </div>

      {completedEvents.length > 0 && (
        <Section title="Events">
          {completedEvents.map(e => (
            <CompletedRow key={e.id} color={getTagColor(e.tagId)} title={e.title}
              subtitle={`${formatTime(e.startTime)} – ${formatTime(e.endTime)}${e.location ? ` · ${e.location}` : ''}`} />
          ))}
        </Section>
      )}

      {completedItems.length > 0 && (
        <Section title="Life Items">
          {completedItems.map(i => (
            <CompletedRow key={i.id} color={getTagColor(i.tagId)} title={i.label}
              subtitle={i.amount != null ? `$${i.amount.toFixed(2)}` : i.type} />
          ))}
        </Section>
      )}

      {completedHabitLogs.length > 0 && (
        <Section title="Habits">
          {completedHabitLogs.map(log => {
            const habit = habits.find(h => h.id === log.habitId)
            if (!habit) return null
            return (
              <CompletedRow key={log.id} color="#0aff99" title={habit.name}
                subtitle={log.value != null ? `${log.value} ${habit.goalUnit ?? ''}`.trim() : 'Done'} />
            )
          })}
        </Section>
      )}

      {dayLogs.length > 0 && (
        <Section title="What I Did">
          {dayLogs.map(l => <CompletedRow key={l.id} color="#0aefff" title={l.text} subtitle="" />)}
        </Section>
      )}

      {total === 0 && (
        <div style={{
          textAlign: 'center', padding: 48,
          color: 'var(--text-muted)', fontSize: 12,
          border: '1px dashed var(--border)', borderRadius: 12,
          letterSpacing: 0.3,
        }}>
          Nothing completed for this day yet
        </div>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div className="section-label" style={{ marginBottom: 8 }}>{title}</div>
      {children}
    </div>
  )
}

function CompletedRow({ color, title, subtitle }: { color: string; title: string; subtitle: string }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '10px 14px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderLeft: `3px solid ${color}`,
      borderRadius: 10, marginBottom: 6,
    }}>
      <Check size={13} color={color} strokeWidth={2.5} style={{ flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{subtitle}</div>}
      </div>
    </div>
  )
}
