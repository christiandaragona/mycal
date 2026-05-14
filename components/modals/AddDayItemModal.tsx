'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { uid } from '@/lib/utils'
import { DayItem } from '@/lib/types'
import { Modal } from './AddEventModal'
import { Receipt, Banknote, Briefcase, Sun, ShoppingBag, Tag } from 'lucide-react'

const TYPES = [
  { value: 'bill', label: 'Bill Due', Icon: Receipt },
  { value: 'payday', label: 'Pay Day', Icon: Banknote },
  { value: 'workday', label: 'Work Day', Icon: Briefcase },
  { value: 'vacation', label: 'Vacation', Icon: Sun },
  { value: 'errand', label: 'Errand', Icon: ShoppingBag },
  { value: 'custom', label: 'Custom', Icon: Tag },
] as const

const TYPE_TAG: Record<string, string> = {
  bill: 'bills', payday: 'payday', workday: 'workday',
  vacation: 'vacation', errand: 'errands', custom: 'custom1',
}

interface Props {
  defaultDate: string
  onClose: () => void
  editItem?: DayItem
}

export default function AddDayItemModal({ defaultDate, onClose, editItem }: Props) {
  const { addDayItem, updateDayItem } = useStore()
  const [type, setType] = useState<DayItem['type']>(editItem?.type ?? 'errand')
  const [label, setLabel] = useState(editItem?.label ?? '')
  const [date, setDate] = useState(editItem?.date ?? defaultDate)
  const [amount, setAmount] = useState(editItem?.amount?.toString() ?? '')

  const submit = () => {
    if (!label.trim()) return
    const item: DayItem = {
      id: editItem?.id ?? uid(),
      date, type,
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

  return (
    <Modal title={editItem ? 'Edit Item' : 'New Life Item'} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label>Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {TYPES.map(({ value, label: lbl, Icon }) => (
              <button
                key={value}
                onClick={() => setType(value as DayItem['type'])}
                style={{
                  padding: '10px 6px',
                  borderRadius: 8,
                  border: `1px solid ${type === value ? 'var(--primary)' : 'var(--border)'}`,
                  background: type === value ? 'rgba(7,42,200,0.07)' : 'transparent',
                  color: type === value ? 'var(--primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: 11,
                  fontFamily: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 5,
                  transition: 'all 0.12s',
                }}
              >
                <Icon size={16} strokeWidth={1.5} />
                {lbl}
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
        {(type === 'bill' || type === 'payday') && (
          <div>
            <label>Amount ($)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" step="0.01" />
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button className="btn-primary" style={{ flex: 1 }} onClick={submit}>
            {editItem ? 'Save' : 'Add Item'}
          </button>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  )
}
