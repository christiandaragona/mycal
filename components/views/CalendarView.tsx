'use client'

import { useState } from 'react'
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, isSameDay, parseISO, addWeeks, subWeeks, addMonths, subMonths } from 'date-fns'
import { useStore } from '@/lib/store'
import { todayStr } from '@/lib/utils'
import EventCard from '../EventCard'
import DayItemCard from '../DayItemCard'
import AddEventModal from '../modals/AddEventModal'
import AddDayItemModal from '../modals/AddDayItemModal'

type View = 'day' | 'week' | 'month'

const HOURS = Array.from({ length: 24 }, (_, i) => i)

export default function CalendarView() {
  const { events, dayItems, tags } = useStore()
  const [view, setView] = useState<View>('week')
  const [current, setCurrent] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [addEventDate, setAddEventDate] = useState<string | null>(null)
  const [addItemDate, setAddItemDate] = useState<string | null>(null)
  const [editEventId, setEditEventId] = useState<string | null>(null)

  const getTagColor = (tagId: string) => tags.find(t => t.id === tagId)?.color ?? '#555'

  const getEventsForDate = (dateStr: string) =>
    events.filter(e => e.date === dateStr).sort((a, b) => a.startTime.localeCompare(b.startTime))

  const getItemsForDate = (dateStr: string) =>
    dayItems.filter(i => i.date === dateStr)

  // Navigation
  const prev = () => {
    if (view === 'week') setCurrent(subWeeks(current, 1))
    else if (view === 'month') setCurrent(subMonths(current, 1))
    else setCurrent(addDays(current, -1))
  }

  const next = () => {
    if (view === 'week') setCurrent(addWeeks(current, 1))
    else if (view === 'month') setCurrent(addMonths(current, 1))
    else setCurrent(addDays(current, 1))
  }

  const today = todayStr()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-card)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        flexWrap: 'wrap',
        gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={prev} style={navBtn}>‹</button>
          <span style={{ fontWeight: 700, fontSize: 14, minWidth: 160, textAlign: 'center' }}>
            {view === 'month'
              ? format(current, 'MMMM yyyy')
              : view === 'week'
              ? `${format(startOfWeek(current, { weekStartsOn: 0 }), 'MMM d')} – ${format(addDays(startOfWeek(current, { weekStartsOn: 0 }), 6), 'MMM d, yyyy')}`
              : format(current, 'EEEE, MMM d, yyyy')}
          </span>
          <button onClick={next} style={navBtn}>›</button>
          <button
            onClick={() => setCurrent(new Date())}
            style={{
              ...navBtn,
              background: 'var(--bg-input)',
              padding: '4px 10px',
              borderRadius: 6,
              fontSize: 11,
              border: '1px solid var(--border)',
            }}
          >
            Today
          </button>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['day', 'week', 'month'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: '6px 14px',
                borderRadius: 6,
                border: 'none',
                background: view === v ? '#072ac8' : 'var(--bg-input)',
                color: view === v ? '#fff' : 'var(--text)',
                fontFamily: 'inherit',
                fontSize: 12,
                cursor: 'pointer',
                fontWeight: view === v ? 700 : 400,
              }}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Views */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {view === 'month' && (
          <MonthView
            current={current}
            today={today}
            getEventsForDate={getEventsForDate}
            getItemsForDate={getItemsForDate}
            getTagColor={getTagColor}
            onSelectDate={d => { setSelectedDate(d); setView('day'); setCurrent(parseISO(d)) }}
          />
        )}
        {view === 'week' && (
          <WeekView
            current={current}
            today={today}
            getEventsForDate={getEventsForDate}
            getTagColor={getTagColor}
            onAddEvent={d => setAddEventDate(d)}
            onEditEvent={id => setEditEventId(id)}
          />
        )}
        {view === 'day' && (
          <DayDetailView
            dateStr={format(current, 'yyyy-MM-dd')}
            today={today}
            events={getEventsForDate(format(current, 'yyyy-MM-dd'))}
            items={getItemsForDate(format(current, 'yyyy-MM-dd'))}
            getTagColor={getTagColor}
            onAddEvent={() => setAddEventDate(format(current, 'yyyy-MM-dd'))}
            onAddItem={() => setAddItemDate(format(current, 'yyyy-MM-dd'))}
            onEditEvent={id => setEditEventId(id)}
          />
        )}
      </div>

      {addEventDate && (
        <AddEventModal defaultDate={addEventDate} onClose={() => setAddEventDate(null)} />
      )}
      {editEventId && (
        <AddEventModal defaultDate={today} onClose={() => setEditEventId(null)} editId={editEventId} />
      )}
      {addItemDate && (
        <AddDayItemModal defaultDate={addItemDate} onClose={() => setAddItemDate(null)} />
      )}
    </div>
  )
}

const navBtn: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text)',
  cursor: 'pointer',
  fontSize: 20,
  fontFamily: 'inherit',
  padding: '2px 6px',
}

// ── Month View ──────────────────────────────────────────────────────────────

function MonthView({ current, today, getEventsForDate, getItemsForDate, getTagColor, onSelectDate }: {
  current: Date
  today: string
  getEventsForDate: (d: string) => ReturnType<typeof useStore>['events']
  getItemsForDate: (d: string) => ReturnType<typeof useStore>['dayItems']
  getTagColor: (id: string) => string
  onSelectDate: (d: string) => void
}) {
  const start = startOfMonth(current)
  const end = endOfMonth(current)
  const gridStart = startOfWeek(start, { weekStartsOn: 0 })
  const days: Date[] = []
  let d = gridStart
  while (d <= end || days.length % 7 !== 0) {
    days.push(d)
    d = addDays(d, 1)
    if (days.length > 42) break
  }
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div style={{ padding: '0 8px 16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, marginBottom: 4 }}>
        {DAYS.map(d => (
          <div key={d} style={{ textAlign: 'center', padding: '8px 0', fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
        {days.map((day, i) => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const isCurrentMonth = day.getMonth() === current.getMonth()
          const isToday = dateStr === today
          const dayEvents = getEventsForDate(dateStr)
          const dayItems = getItemsForDate(dateStr)
          const allItems = [...dayEvents, ...dayItems]

          return (
            <div
              key={i}
              onClick={() => onSelectDate(dateStr)}
              style={{
                minHeight: 80,
                padding: 6,
                borderRadius: 8,
                border: `1px solid ${isToday ? '#072ac8' : 'var(--border)'}`,
                background: isToday ? 'rgba(7,42,200,0.06)' : 'var(--bg-card)',
                opacity: isCurrentMonth ? 1 : 0.35,
                cursor: 'pointer',
              }}
            >
              <div style={{
                fontSize: 12,
                fontWeight: isToday ? 700 : 400,
                color: isToday ? '#072ac8' : 'var(--text)',
                marginBottom: 4,
              }}>
                {format(day, 'd')}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {allItems.slice(0, 4).map((item, j) => (
                  <div
                    key={j}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: getTagColor(item.tagId),
                      flexShrink: 0,
                    }}
                  />
                ))}
                {allItems.length > 4 && (
                  <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>+{allItems.length - 4}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Week View ───────────────────────────────────────────────────────────────

function WeekView({ current, today, getEventsForDate, getTagColor, onAddEvent, onEditEvent }: {
  current: Date
  today: string
  getEventsForDate: (d: string) => ReturnType<typeof useStore>['events']
  getTagColor: (id: string) => string
  onAddEvent: (d: string) => void
  onEditEvent: (id: string) => void
}) {
  const weekStart = startOfWeek(current, { weekStartsOn: 0 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'auto' }}>
      {/* Time column */}
      <div style={{ width: 50, flexShrink: 0, borderRight: '1px solid var(--border)' }}>
        <div style={{ height: 48 }} /> {/* header spacer */}
        {HOURS.map(h => (
          <div key={h} style={{ height: 60, borderTop: '1px solid var(--border)', padding: '2px 4px 0', fontSize: 10, color: 'var(--text-muted)', textAlign: 'right' }}>
            {h === 0 ? '' : `${h}:00`}
          </div>
        ))}
      </div>

      {/* Day columns */}
      {days.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd')
        const isToday = dateStr === today
        const dayEvents = getEventsForDate(dateStr)

        return (
          <div key={dateStr} style={{ flex: 1, minWidth: 90, borderRight: '1px solid var(--border)', position: 'relative' }}>
            {/* Day header */}
            <div
              style={{
                height: 48,
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: isToday ? 'rgba(7,42,200,0.07)' : 'var(--bg-card)',
                cursor: 'pointer',
                position: 'sticky',
                top: 0,
                zIndex: 2,
              }}
              onClick={() => onAddEvent(dateStr)}
            >
              <div style={{ fontSize: 10, color: isToday ? '#072ac8' : 'var(--text-muted)', fontWeight: 700 }}>
                {format(day, 'EEE')}
              </div>
              <div style={{
                fontSize: 16,
                fontWeight: 700,
                color: isToday ? '#fff' : 'var(--text)',
                background: isToday ? '#072ac8' : 'transparent',
                borderRadius: '50%',
                width: 28,
                height: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {format(day, 'd')}
              </div>
            </div>

            {/* Hour grid */}
            <div style={{ position: 'relative' }}>
              {HOURS.map(h => (
                <div key={h} style={{ height: 60, borderTop: '1px solid var(--border)' }} />
              ))}

              {/* Events */}
              {dayEvents.map(event => {
                const [sh, sm] = event.startTime.split(':').map(Number)
                const [eh, em] = event.endTime.split(':').map(Number)
                const top = (sh * 60 + sm)
                const height = Math.max((eh * 60 + em) - top, 30)

                return (
                  <div
                    key={event.id}
                    onClick={() => onEditEvent(event.id)}
                    style={{
                      position: 'absolute',
                      top: top,
                      left: 2,
                      right: 2,
                      height: height,
                      background: getTagColor(event.tagId),
                      borderRadius: 6,
                      padding: '3px 5px',
                      fontSize: 11,
                      color: '#fff',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      opacity: event.completed ? 0.5 : 0.9,
                      zIndex: 1,
                    }}
                  >
                    <div style={{ fontWeight: 700, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.title}</div>
                    {height > 40 && <div style={{ fontSize: 10, opacity: 0.85 }}>{event.startTime} – {event.endTime}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Day Detail View ─────────────────────────────────────────────────────────

function DayDetailView({ dateStr, today, events, items, getTagColor, onAddEvent, onAddItem, onEditEvent }: {
  dateStr: string
  today: string
  events: ReturnType<typeof useStore>['events']
  items: ReturnType<typeof useStore>['dayItems']
  getTagColor: (id: string) => string
  onAddEvent: () => void
  onAddItem: () => void
  onEditEvent: (id: string) => void
}) {
  const isToday = dateStr === today

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: '0 auto' }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 2 }}>
            {isToday ? 'TODAY' : format(parseISO(dateStr), 'EEEE').toUpperCase()}
          </div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{format(parseISO(dateStr), 'MMMM d, yyyy')}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-ghost" onClick={onAddItem} style={{ fontSize: 12, padding: '6px 12px' }}>+ Item</button>
          <button className="btn-primary" onClick={onAddEvent} style={{ fontSize: 12, padding: '6px 12px' }}>+ Event</button>
        </div>
      </div>

      {items.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 8 }}>LIFE ITEMS</div>
          {items.map(item => <DayItemCard key={item.id} item={item} tagColor={getTagColor(item.tagId)} />)}
        </div>
      )}

      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 8 }}>EVENTS</div>
        {events.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 20 }}>No events</div>
        ) : (
          events.map(event => (
            <EventCard key={event.id} event={event} tagColor={getTagColor(event.tagId)} onEdit={() => onEditEvent(event.id)} />
          ))
        )}
      </div>
    </div>
  )
}
