'use client'

import { DayItem } from '@/lib/types'
import { useStore } from '@/lib/store'

const TYPE_ICONS: Record<string, string> = {
  bill: '💸',
  payday: '💰',
  workday: '💼',
  vacation: '🌴',
  errand: '📋',
  custom: '📌',
}

interface Props {
  item: DayItem
  tagColor: string
}

export default function DayItemCard({ item, tagColor }: Props) {
  const { updateDayItem, deleteDayItem } = useStore()
  const toggle = () => updateDayItem({ ...item, completed: !item.completed, ...(item.type === 'bill' ? { paid: !item.paid } : {}) })

  const isDone = item.type === 'bill' ? !!item.paid : item.completed

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 14px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderLeft: `4px solid ${tagColor}`,
        borderRadius: 10,
        marginBottom: 6,
        opacity: isDone ? 0.55 : 1,
      }}
    >
      <button
        onClick={toggle}
        style={{
          width: 18,
          height: 18,
          borderRadius: 4,
          border: `2px solid ${tagColor}`,
          background: isDone ? tagColor : 'transparent',
          cursor: 'pointer',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isDone && <span style={{ color: '#fff', fontSize: 11 }}>✓</span>}
      </button>

      <span style={{ fontSize: 16, flexShrink: 0 }}>{TYPE_ICONS[item.type] ?? '📌'}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, textDecoration: isDone ? 'line-through' : 'none' }}>
          {item.label}
        </div>
        {item.amount != null && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {item.type === 'payday' ? '+' : '-'}${item.amount.toFixed(2)}
          </div>
        )}
      </div>

      <button
        onClick={() => deleteDayItem(item.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text-muted)' }}
      >
        🗑️
      </button>
    </div>
  )
}
