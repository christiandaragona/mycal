'use client'

import { useState } from 'react'
import { Habit, HabitLog } from '@/lib/types'
import { uid } from '@/lib/utils'
import { Flame } from 'lucide-react'

interface Props {
  habit: Habit
  log?: HabitLog
  date: string
  onUpdate: (log: HabitLog) => void
}

export default function HabitRow({ habit, log, date, onUpdate }: Props) {
  const [inputVal, setInputVal] = useState(log?.value?.toString() ?? '')
  const done = log?.completed ?? false

  const toggle = () => {
    onUpdate({
      id: log?.id ?? uid(),
      habitId: habit.id,
      date,
      completed: !done,
      value: log?.value,
    })
  }

  const submitNumeric = () => {
    const val = parseFloat(inputVal)
    if (isNaN(val)) return
    const completed = habit.goalValue ? val >= habit.goalValue : val > 0
    onUpdate({ id: log?.id ?? uid(), habitId: habit.id, date, completed, value: val })
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 14px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      marginBottom: 6,
      opacity: done ? 0.5 : 1,
    }}>
      {habit.goalType === 'checkbox' ? (
        <button
          onClick={toggle}
          style={{
            width: 16,
            height: 16,
            borderRadius: 4,
            border: `1.5px solid ${done ? '#0aff99' : 'var(--border)'}`,
            background: done ? '#0aff99' : 'transparent',
            cursor: 'pointer',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.12s',
          }}
        >
          {done && (
            <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
              <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      ) : (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="number"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onBlur={submitNumeric}
            onKeyDown={e => e.key === 'Enter' && submitNumeric()}
            style={{ width: 64, padding: '4px 8px', fontSize: 11 }}
            placeholder="0"
          />
          {habit.goalUnit && (
            <span style={{ fontSize: 10, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{habit.goalUnit}</span>
          )}
        </div>
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, textDecoration: done ? 'line-through' : 'none', letterSpacing: 0.2 }}>
          {habit.name}
        </div>
        {habit.goalType === 'numeric' && habit.goalValue && (
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
            Goal: {habit.goalValue} {habit.goalUnit}
            {log?.value != null && ` · ${log.value} logged`}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#ffd300', flexShrink: 0 }}>
        <Flame size={12} strokeWidth={1.5} fill={habit.streak > 0 ? '#ffd300' : 'none'} />
        <span style={{ fontSize: 11, fontWeight: 700 }}>{habit.streak}</span>
      </div>
    </div>
  )
}
