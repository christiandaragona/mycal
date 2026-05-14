'use client'

import { useState } from 'react'
import { Habit, HabitLog } from '@/lib/types'
import { uid } from '@/lib/utils'

interface Props {
  habit: Habit
  log?: HabitLog
  date: string
  onUpdate: (log: HabitLog) => void
}

export default function HabitRow({ habit, log, date, onUpdate }: Props) {
  const [inputVal, setInputVal] = useState(log?.value?.toString() ?? '')

  const toggle = () => {
    onUpdate({
      id: log?.id ?? uid(),
      habitId: habit.id,
      date,
      completed: !log?.completed,
      value: log?.value,
    })
  }

  const submitNumeric = () => {
    const val = parseFloat(inputVal)
    if (isNaN(val)) return
    const done = habit.goalValue ? val >= habit.goalValue : val > 0
    onUpdate({
      id: log?.id ?? uid(),
      habitId: habit.id,
      date,
      completed: done,
      value: val,
    })
  }

  const done = log?.completed ?? false

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 14px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        marginBottom: 6,
        opacity: done ? 0.6 : 1,
      }}
    >
      {/* Checkbox (for checkbox type) */}
      {habit.goalType === 'checkbox' ? (
        <button
          onClick={toggle}
          style={{
            width: 20,
            height: 20,
            borderRadius: 4,
            border: '2px solid #0aff99',
            background: done ? '#0aff99' : 'transparent',
            cursor: 'pointer',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {done && <span style={{ color: '#000', fontSize: 12 }}>✓</span>}
        </button>
      ) : (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="number"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onBlur={submitNumeric}
            onKeyDown={e => e.key === 'Enter' && submitNumeric()}
            style={{ width: 70, padding: '4px 8px', fontSize: 12 }}
            placeholder="0"
          />
          {habit.goalUnit && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{habit.goalUnit}</span>}
        </div>
      )}

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, textDecoration: done ? 'line-through' : 'none' }}>
          {habit.name}
        </div>
        {habit.goalType === 'numeric' && habit.goalValue && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Goal: {habit.goalValue} {habit.goalUnit}
            {log?.value != null && ` · Current: ${log.value} ${habit.goalUnit}`}
          </div>
        )}
      </div>

      {/* Streak */}
      <div style={{ fontSize: 12, color: '#ffd300', flexShrink: 0, fontWeight: 700 }}>
        🔥 {habit.streak}
      </div>
    </div>
  )
}
