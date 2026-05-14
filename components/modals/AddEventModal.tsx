'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { uid } from '@/lib/utils'
import { CalEvent } from '@/lib/types'
import { X } from 'lucide-react'

interface Props {
  defaultDate: string
  onClose: () => void
  editId?: string
}

export default function AddEventModal({ defaultDate, onClose, editId }: Props) {
  const { tags, addEvent, updateEvent, events } = useStore()
  const existing = editId ? events.find(e => e.id === editId) : undefined

  const [title, setTitle] = useState(existing?.title ?? '')
  const [date, setDate] = useState(existing?.date ?? defaultDate)
  const [startTime, setStartTime] = useState(existing?.startTime ?? '09:00')
  const [endTime, setEndTime] = useState(existing?.endTime ?? '10:00')
  const [location, setLocation] = useState(existing?.location ?? '')
  const [tagId, setTagId] = useState(existing?.tagId ?? 'general')
  const [notifications, setNotifications] = useState<number[]>(existing?.notifications ?? [60, 30, 15, 5])
  const [notifInput, setNotifInput] = useState('')

  const addNotif = () => {
    const val = parseInt(notifInput)
    if (!isNaN(val) && val > 0 && !notifications.includes(val)) {
      setNotifications(prev => [...prev, val].sort((a, b) => b - a))
    }
    setNotifInput('')
  }

  const submit = () => {
    if (!title.trim()) return
    const event: CalEvent = {
      id: existing?.id ?? uid(),
      title: title.trim(),
      date, startTime, endTime,
      location: location.trim(),
      tagId,
      completed: existing?.completed ?? false,
      notifications,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    }
    if (existing) updateEvent(event)
    else addEvent(event)
    onClose()
  }

  return (
    <Modal title={editId ? 'Edit Event' : 'New Event'} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Title">
          <input autoFocus value={title} onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()} placeholder="Event title" />
        </Field>
        <Field label="Date">
          <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Field label="Start">
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
          </Field>
          <Field label="End">
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
          </Field>
        </div>
        <Field label="Location">
          <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Optional" />
        </Field>
        <Field label="Tag">
          <select value={tagId} onChange={e => setTagId(e.target.value)}>
            {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
        <Field label="Reminders">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            {notifications.map(n => (
              <span key={n} style={{
                border: '1px solid var(--primary)',
                color: 'var(--primary)',
                borderRadius: 20,
                padding: '3px 10px',
                fontSize: 11,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}>
                {n}m
                <button
                  onClick={() => setNotifications(p => p.filter(x => x !== n))}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 11, padding: 0, lineHeight: 1 }}
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="number" value={notifInput} onChange={e => setNotifInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addNotif()} placeholder="Add minutes" />
            <button className="btn-ghost" onClick={addNotif}>Add</button>
          </div>
        </Field>
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button className="btn-primary" style={{ flex: 1 }} onClick={submit}>
            {editId ? 'Save' : 'Add Event'}
          </button>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label>{label}</label>{children}</div>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
        paddingTop: 'calc(env(safe-area-inset-top) + 16px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 460, maxHeight: '90dvh', overflowY: 'auto', padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: 0.3 }}>{title}</div>
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
