'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { formatDate, todayStr, formatTime } from '@/lib/utils'
import { format, subDays, parseISO } from 'date-fns'

export default function CompletedView() {
  const { events, dayItems, manualLogs, habitLogs, habits, tags } = useStore()
  const [selectedDate, setSelectedDate] = useState(todayStr())

  const getTagColor = (tagId: string) => tags.find(t => t.id === tagId)?.color ?? '#555'

  const completedEvents = events.filter(e => e.date === selectedDate && e.completed)
  const completedItems = dayItems.filter(i => i.date === selectedDate && (i.type === 'bill' ? i.paid : i.completed))
  const dayManualLogs = manualLogs.filter(l => l.date === selectedDate)
  const dayHabitLogs = habitLogs.filter(l => l.date === selectedDate && l.completed)

  // Quick date picker - last 7 days + today
  const recentDays = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), i)
    return format(d, 'yyyy-MM-dd')
  })

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: 2 }}>COMPLETED</div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>Daily Log</div>
      </div>

      {/* Date selector */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 24, paddingBottom: 4 }}>
        {recentDays.map(d => {
          const isSelected = d === selectedDate
          const isToday = d === todayStr()
          return (
            <button
              key={d}
              onClick={() => setSelectedDate(d)}
              style={{
                flexShrink: 0,
                padding: '8px 14px',
                borderRadius: 8,
                border: `2px solid ${isSelected ? '#072ac8' : 'var(--border)'}`,
                background: isSelected ? '#072ac8' : 'var(--bg-card)',
                color: isSelected ? '#fff' : 'var(--text)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 11,
                fontWeight: isToday ? 700 : 400,
              }}
            >
              {isToday ? 'Today' : format(parseISO(d), 'EEE M/d')}
            </button>
          )
        })}
        <input
          type="date"
          value={selectedDate}
          onChange={e => setSelectedDate(e.target.value)}
          style={{ flexShrink: 0, fontSize: 11, padding: '6px 10px', width: 'auto' }}
        />
      </div>

      <div style={{ marginBottom: 6, color: 'var(--text-muted)', fontSize: 12 }}>
        {formatDate(selectedDate)}
      </div>

      {/* Completed Events */}
      {completedEvents.length > 0 && (
        <Section title="Events Completed">
          {completedEvents.map(e => (
            <CompletedRow
              key={e.id}
              color={getTagColor(e.tagId)}
              title={e.title}
              subtitle={`${formatTime(e.startTime)} – ${formatTime(e.endTime)}${e.location ? ` · ${e.location}` : ''}`}
            />
          ))}
        </Section>
      )}

      {/* Completed Life Items */}
      {completedItems.length > 0 && (
        <Section title="Life Items Done">
          {completedItems.map(i => (
            <CompletedRow
              key={i.id}
              color={getTagColor(i.tagId)}
              title={i.label}
              subtitle={i.amount != null ? `$${i.amount.toFixed(2)}` : i.type}
            />
          ))}
        </Section>
      )}

      {/* Completed Habits */}
      {dayHabitLogs.length > 0 && (
        <Section title="Habits Hit">
          {dayHabitLogs.map(log => {
            const habit = habits.find(h => h.id === log.habitId)
            if (!habit) return null
            return (
              <CompletedRow
                key={log.id}
                color="#0aff99"
                title={habit.name}
                subtitle={log.value != null ? `${log.value} ${habit.goalUnit ?? ''}`.trim() : 'Done'}
              />
            )
          })}
        </Section>
      )}

      {/* Manual logs */}
      {dayManualLogs.length > 0 && (
        <Section title="What I Did">
          {dayManualLogs.map(l => (
            <CompletedRow key={l.id} color="#0aefff" title={l.text} subtitle="" />
          ))}
        </Section>
      )}

      {completedEvents.length === 0 && completedItems.length === 0 && dayHabitLogs.length === 0 && dayManualLogs.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: 40,
          color: 'var(--text-muted)',
          fontSize: 13,
          border: '1px dashed var(--border)',
          borderRadius: 12,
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
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 8 }}>
        {title.toUpperCase()}
      </div>
      {children}
    </div>
  )
}

function CompletedRow({ color, title, subtitle }: { color: string; title: string; subtitle: string }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 14px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderLeft: `4px solid ${color}`,
      borderRadius: 10,
      marginBottom: 6,
    }}>
      <span style={{ color, fontSize: 16 }}>✓</span>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{subtitle}</div>}
      </div>
    </div>
  )
}
