'use client'

import { DayItem } from '@/lib/types'
import { useStore } from '@/lib/store'
import { Receipt, Banknote, Briefcase, Sun, ShoppingBag, Tag, Trash2 } from 'lucide-react'

const TYPE_ICONS = {
  bill: Receipt,
  payday: Banknote,
  workday: Briefcase,
  vacation: Sun,
  errand: ShoppingBag,
  custom: Tag,
}

interface Props {
  item: DayItem
  tagColor: string
}

export default function DayItemCard({ item, tagColor }: Props) {
  const { updateDayItem, deleteDayItem } = useStore()
  const toggle = () => updateDayItem({
    ...item,
    completed: !item.completed,
    ...(item.type === 'bill' ? { paid: !item.paid } : {}),
  })

  const isDone = item.type === 'bill' ? !!item.paid : item.completed
  const Icon = TYPE_ICONS[item.type] ?? Tag

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 14px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderLeft: `3px solid ${tagColor}`,
      borderRadius: 10,
      marginBottom: 6,
      opacity: isDone ? 0.45 : 1,
      transition: 'opacity 0.2s',
    }}>
      <button
        onClick={toggle}
        style={{
          width: 16,
          height: 16,
          borderRadius: 4,
          border: `1.5px solid ${isDone ? tagColor : 'var(--border)'}`,
          background: isDone ? tagColor : 'transparent',
          cursor: 'pointer',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.12s',
        }}
      >
        {isDone && (
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
            <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      <Icon size={14} color={tagColor} strokeWidth={1.5} style={{ flexShrink: 0 }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, textDecoration: isDone ? 'line-through' : 'none', letterSpacing: 0.2 }}>
          {item.label}
        </div>
        {item.amount != null && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
            {item.type === 'payday' ? '+' : '-'}${item.amount.toFixed(2)}
          </div>
        )}
      </div>

      <button className="btn-icon" onClick={() => deleteDayItem(item.id)}>
        <Trash2 size={13} strokeWidth={1.5} />
      </button>
    </div>
  )
}
