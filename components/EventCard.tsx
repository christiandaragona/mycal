'use client'

import { CalEvent } from '@/lib/types'
import { formatTime } from '@/lib/utils'
import { useStore } from '@/lib/store'
import { Clock, MapPin, Pencil, Trash2 } from 'lucide-react'

interface Props {
  event: CalEvent
  tagColor: string
  onEdit: () => void
}

export default function EventCard({ event, tagColor, onEdit }: Props) {
  const { updateEvent, deleteEvent } = useStore()
  const toggle = () => updateEvent({ ...event, completed: !event.completed })

  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      padding: '12px 14px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderLeft: `3px solid ${tagColor}`,
      borderRadius: 10,
      marginBottom: 6,
      opacity: event.completed ? 0.45 : 1,
      transition: 'opacity 0.2s',
    }}>
      {/* Checkbox */}
      <button
        onClick={toggle}
        aria-label="Toggle complete"
        style={{
          marginTop: 1,
          width: 16,
          height: 16,
          borderRadius: 4,
          border: `1.5px solid ${event.completed ? tagColor : 'var(--border)'}`,
          background: event.completed ? tagColor : 'transparent',
          cursor: 'pointer',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.12s',
        }}
      >
        {event.completed && (
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
            <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 600,
          fontSize: 13,
          textDecoration: event.completed ? 'line-through' : 'none',
          marginBottom: 4,
          letterSpacing: 0.2,
        }}>
          {event.title}
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
            <Clock size={11} strokeWidth={1.5} />
            {formatTime(event.startTime)} – {formatTime(event.endTime)}
          </span>
          {event.location && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
              <MapPin size={11} strokeWidth={1.5} />
              {event.location}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
        <button className="btn-icon" onClick={onEdit} title="Edit">
          <Pencil size={14} strokeWidth={1.5} />
        </button>
        <button className="btn-icon" onClick={() => deleteEvent(event.id)} title="Delete">
          <Trash2 size={14} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}
