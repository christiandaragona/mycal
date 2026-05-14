'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { uid } from '@/lib/utils'
import { DayItem } from '@/lib/types'
import { Modal } from './AddEventModal'

const TYPES = [
  { value: 'bill', label: 'Bill Due', icon: '💸' },
  { value: 'payday', label: 'Pay Day', icon: '💰' },
  { value: 'workday', label: 'Work Day', icon: '💼' },
  { value: 'vacation', label: 'Vacation / Day Off', icon: '🌴' },
  { value: 'errand', label: 'Errand', icon: '📋' },
  { value: 'custom', label: 'Custom', icon: '📌' },
] as const

const TYPE_TAG: Record<string, string> = {
  bill: 'bills',
  payday: 'payday',
  workday: 'workday',
  vacation: 'vacation',
  errand: 'errands',
  custom: 'custom1',
}

interface Props {
  defaultDate: string
  onClose: () => void
  editItem?: DayItem
}

export default function AddDayItemModal({ defaultDate, onClose, editItem }: Props) {
  const { addDayItem, updateDayItem, tags } = useStore()
  const [type, setType] = useState<DayItem['type']>(editItem?.type ?? 'errand')
  const [label, setLabel] = useState(editItem?.label ?? '')
  const [date, setDate] = useState(editItem?.date ?? defaultDate)
  const [amount, setAmount] = useState(editItem?.amount?.toString() ?? '')

  const submit = () => {
    if (!label.trim()) return
    const item: DayItem = {
      id: editItem?.id ?? uid(),
      date,
      type,
      label: label.trim(),
      amount: amount ? parseFloat(amount) : undefined,
      paid: editItem?.paid ?? false,
      tagId: TYPE_TAG[type] ?? 'custom1',
      completed: editItem?.completed ?? false,
    }
    if (editItem) updateDayItem(item)
    else addDayItem(item)
    onClose()
  }

  const showAmount = type === 'bill' || type === 'payday'

  return (
    <Modal title={editItem ? 'Edit Item' : 'Add Life Item'} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label>Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {TYPES.map(t => (
              <button
                key={t.value}
                onClick={() => setType(t.value as DayItem['type'])}
                style={{
                  padding: '10px 8px',
                  borderRadius: 8,
                  border: `2px solid ${type === t.value ? '#072ac8' : 'var(--border)'}`,
                  background: type === t.value ? 'rgba(7,42,200,0.1)' : 'var(--bg-card)',
                  cursor: 'pointer',
                  fontSize: 11,
                  color: 'var(--text)',
                  fontFamily: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span style={{ fontSize: 20 }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label>Label</label>
          <input autoFocus value={label} onChange={e => setLabel(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()} placeholder="e.g. Rent, Salary, Bank run..." />
        </div>
        <div>
          <label>Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        {showAmount && (
          <div>
            <label>Amount ($)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" step="0.01" />
          </div>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-primary" style={{ flex: 1 }} onClick={submit}>
            {editItem ? 'Save Changes' : 'Add Item'}
          </button>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  )
}
