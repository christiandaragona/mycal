'use client'

import { CalEvent } from '@/lib/types'
import { formatTime } from '@/lib/utils'
import { useStore } from '@/lib/store'

interface Props {
  event: CalEvent
  tagColor: string
  onEdit: () => void
}

export default function EventCard({ event, tagColor, onEdit }: Props) {
  const { updateEvent, deleteEvent } = useStore()

  const toggle = () => updateEvent({ ...event, completed: !event.completed })

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        padding: '12px 14px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderLeft: `4px solid ${tagColor}`,
        borderRadius: 10,
        marginBottom: 8,
        opacity: event.completed ? 0.55 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      {/* Checkbox */}
      <button
        onClick={toggle}
        aria-label="Toggle complete"
        style={{
          marginTop: 2,
          width: 18,
          height: 18,
          borderRadius: 4,
          border: `2px solid ${tagColor}`,
          background: event.completed ? tagColor : 'transparent',
          cursor: 'pointer',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {event.completed && <span style={{ color: '#fff', fontSize: 11, lineHeight: 1 }}>✓</span>}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 600,
          fontSize: 14,
          textDecoration: event.completed ? 'line-through' : 'none',
          color: 'var(--text)',
          marginBottom: 2,
        }}>
          {event.title}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span>🕐 {formatTime(event.startTime)} – {formatTime(event.endTime)}</span>
          {event.location && <span>📍 {event.location}</span>}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        <button
          onClick={onEdit}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, color: 'var(--text-muted)' }}
          title="Edit"
        >
          ✏️
        </button>
        <button
          onClick={() => deleteEvent(event.id)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, color: 'var(--text-muted)' }}
          title="Delete"
        >
          🗑️
        </button>
      </div>
    </div>
  )
}
