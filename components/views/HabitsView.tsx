'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { uid, todayStr, shouldShowHabitOnDate } from '@/lib/utils'
import { Habit } from '@/lib/types'
import HabitRow from '../HabitRow'
import { Modal } from '../modals/AddEventModal'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function HabitsView() {
  const { habits, habitLogs, addHabit, updateHabit, deleteHabit, upsertHabitLog } = useStore()
  const [showAdd, setShowAdd] = useState(false)
  const [editHabit, setEditHabit] = useState<Habit | null>(null)
  const today = todayStr()

  const todayHabits = habits.filter(h => shouldShowHabitOnDate(h.frequency, h.customDays, today))

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: 2 }}>HABITS</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>Track Your Progress</div>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Habit</button>
      </div>

      {/* Today's habits */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 10 }}>
          TODAY'S HABITS
        </div>
        {todayHabits.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 20, border: '1px dashed var(--border)', borderRadius: 10 }}>
            No habits scheduled for today
          </div>
        ) : (
          todayHabits.map(h => {
            const log = habitLogs.find(l => l.habitId === h.id && l.date === today)
            return (
              <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <HabitRow habit={h} log={log} date={today} onUpdate={upsertHabitLog} />
                </div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button
                    onClick={() => setEditHabit(h)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text-muted)' }}
                  >✏️</button>
                  <button
                    onClick={() => deleteHabit(h.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text-muted)' }}
                  >🗑️</button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* All habits */}
      {habits.length > todayHabits.length && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 10 }}>
            ALL HABITS
          </div>
          {habits.filter(h => !todayHabits.includes(h)).map(h => (
            <div key={h.id} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              marginBottom: 6,
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{h.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {h.frequency === 'custom'
                    ? h.customDays.map(d => DAY_LABELS[d]).join(', ')
                    : h.frequency}
                  {' · '}🔥 {h.streak} day streak
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => setEditHabit(h)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>✏️</button>
                <button onClick={() => deleteHabit(h.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showAdd || editHabit) && (
        <HabitModal
          existing={editHabit ?? undefined}
          onSave={(h) => {
            if (editHabit) updateHabit(h)
            else addHabit(h)
            setShowAdd(false)
            setEditHabit(null)
          }}
          onClose={() => { setShowAdd(false); setEditHabit(null) }}
        />
      )}
    </div>
  )
}

function HabitModal({ existing, onSave, onClose }: { existing?: Habit; onSave: (h: Habit) => void; onClose: () => void }) {
  const [name, setName] = useState(existing?.name ?? '')
  const [frequency, setFrequency] = useState(existing?.frequency ?? 'daily')
  const [customDays, setCustomDays] = useState<number[]>(existing?.customDays ?? [])
  const [goalType, setGoalType] = useState<'checkbox' | 'numeric'>(existing?.goalType ?? 'checkbox')
  const [goalValue, setGoalValue] = useState(existing?.goalValue?.toString() ?? '')
  const [goalUnit, setGoalUnit] = useState(existing?.goalUnit ?? '')

  const toggleDay = (d: number) =>
    setCustomDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])

  const submit = () => {
    if (!name.trim()) return
    onSave({
      id: existing?.id ?? uid(),
      name: name.trim(),
      frequency: frequency as Habit['frequency'],
      customDays,
      goalType,
      goalValue: goalValue ? parseFloat(goalValue) : undefined,
      goalUnit: goalUnit.trim() || undefined,
      streak: existing?.streak ?? 0,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    })
  }

  return (
    <Modal title={existing ? 'Edit Habit' : 'Add Habit'} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label>Habit Name</label>
          <input autoFocus value={name} onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()} placeholder="e.g. Hit protein goal" />
        </div>
        <div>
          <label>Frequency</label>
          <select value={frequency} onChange={e => setFrequency(e.target.value as Habit['frequency'])}>
            <option value="daily">Every Day</option>
            <option value="weekdays">Weekdays Only</option>
            <option value="weekends">Weekends Only</option>
            <option value="custom">Custom Days</option>
          </select>
        </div>
        {frequency === 'custom' && (
          <div>
            <label>Select Days</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {DAY_LABELS.map((d, i) => (
                <button
                  key={i}
                  onClick={() => toggleDay(i)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: 'none',
                    background: customDays.includes(i) ? '#072ac8' : 'var(--bg-input)',
                    color: customDays.includes(i) ? '#fff' : 'var(--text)',
                    cursor: 'pointer',
                    fontSize: 11,
                    fontFamily: 'inherit',
                  }}
                >
                  {d[0]}
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <label>Goal Type</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {['checkbox', 'numeric'].map(t => (
              <button
                key={t}
                onClick={() => setGoalType(t as 'checkbox' | 'numeric')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 8,
                  border: `2px solid ${goalType === t ? '#072ac8' : 'var(--border)'}`,
                  background: goalType === t ? 'rgba(7,42,200,0.1)' : 'var(--bg-card)',
                  color: 'var(--text)',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 12,
                }}
              >
                {t === 'checkbox' ? '✓ Checkbox' : '# Numeric'}
              </button>
            ))}
          </div>
        </div>
        {goalType === 'numeric' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label>Goal Amount</label>
              <input type="number" value={goalValue} onChange={e => setGoalValue(e.target.value)} placeholder="e.g. 180" />
            </div>
            <div>
              <label>Unit</label>
              <input value={goalUnit} onChange={e => setGoalUnit(e.target.value)} placeholder="e.g. grams" />
            </div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button className="btn-primary" style={{ flex: 1 }} onClick={submit}>
            {existing ? 'Save Changes' : 'Add Habit'}
          </button>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  )
}
